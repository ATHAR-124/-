import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

type RequestStub = {
  url: string;
  method: string;
  mode: string;
  headers: Headers;
};

function request(
  url: string,
  init: { method?: string; mode?: string; range?: boolean } = {}
): RequestStub {
  return {
    url,
    method: init.method ?? "GET",
    mode: init.mode ?? "cors",
    headers: new Headers(init.range ? { Range: "bytes=0-100" } : {}),
  };
}

function loadServiceWorker() {
  const listeners: Record<string, (event: unknown) => void> = {};
  const puts: string[] = [];
  const offlineResponse = { marker: "offline" };
  const cache = {
    addAll: async () => {},
    put: async (req: RequestStub) => {
      puts.push(req.url);
    },
  };
  let fetchImpl: (req: RequestStub) => Promise<unknown> = async () => new Response("ok", { status: 200 });

  const sandbox = {
    self: {
      addEventListener: (type: string, fn: (event: unknown) => void) => {
        listeners[type] = fn;
      },
      location: { origin: "http://localhost" },
      skipWaiting: () => {},
      clients: { claim: () => {} },
    },
    caches: {
      open: async () => cache,
      keys: async () => [],
      delete: async () => true,
      match: async () => offlineResponse,
    },
    fetch: (req: RequestStub) => fetchImpl(req),
    URL,
    Response,
    Headers,
    Promise,
    console,
  };

  const source = readFileSync(join(process.cwd(), "public", "sw.js"), "utf8");
  vm.runInNewContext(source, sandbox);

  function dispatch(req: RequestStub) {
    let captured: Promise<unknown> | undefined;
    listeners.fetch({ request: req, respondWith: (p: Promise<unknown>) => (captured = p) });
    return captured;
  }

  return {
    dispatch,
    puts,
    offlineResponse,
    setFetch(fn: (req: RequestStub) => Promise<unknown>) {
      fetchImpl = fn;
    },
  };
}

test("service worker intercepts same-origin static assets", () => {
  const sw = loadServiceWorker();
  assert.ok(sw.dispatch(request("http://localhost/_next/static/chunks/a.js")));
});

test("service worker never intercepts range requests", () => {
  const sw = loadServiceWorker();
  assert.equal(sw.dispatch(request("http://localhost/icons/icon-192.png", { range: true })), undefined);
});

test("service worker never intercepts API or auth requests", () => {
  const sw = loadServiceWorker();
  assert.equal(sw.dispatch(request("http://localhost/api/csrf")), undefined);
  assert.equal(sw.dispatch(request("http://localhost/api/auth/callback/credentials", { method: "POST" })), undefined);
});

test("service worker does not cache partial responses", async () => {
  const sw = loadServiceWorker();
  sw.setFetch(async () => new Response("partial", { status: 206 }));
  await sw.dispatch(request("http://localhost/_next/static/chunks/a.js"));
  assert.deepEqual(sw.puts, []);
});

test("service worker falls back to the offline page for failed admin navigation", async () => {
  const sw = loadServiceWorker();
  sw.setFetch(async () => {
    throw new Error("offline");
  });
  const response = await sw.dispatch(request("http://localhost/admin/login", { mode: "navigate" }));
  assert.equal(response, sw.offlineResponse);
});

test("service worker ignores cross-origin requests", () => {
  const sw = loadServiceWorker();
  assert.equal(sw.dispatch(request("https://media.w3.org/2010/05/sintel/trailer.mp4")), undefined);
});

test("service worker never caches uploaded files", () => {
  const sw = loadServiceWorker();
  assert.equal(sw.dispatch(request("http://localhost/uploads/support/receipt.jpg")), undefined);
});
