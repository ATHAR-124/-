"use client";

// One token per browser session. Every form on a page shares the same fetch,
// so concurrent CsrfField mounts cannot race to overwrite the cookie.
let cachedToken: string | null = null;
let pendingFetch: Promise<string> | null = null;

export function getCsrfToken(): Promise<string> {
  if (cachedToken) return Promise.resolve(cachedToken);
  if (pendingFetch) return pendingFetch;

  pendingFetch = fetch("/api/csrf", { credentials: "same-origin" })
    .then((response) => response.json())
    .then((data: { token?: unknown }) => {
      cachedToken = typeof data.token === "string" ? data.token : "";
      return cachedToken;
    })
    .catch(() => {
      cachedToken = "";
      return "";
    })
    .finally(() => {
      pendingFetch = null;
    });

  return pendingFetch;
}
