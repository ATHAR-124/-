"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const DUR = 30;
const TAU = Math.PI * 2;
const AMBER = 0xffb547;
const TEAL = 0x3fd0c9;
const ROSE = 0xff6b8a;

const CAPS = [
  { a: 0.3, b: 5.8, t: "جوّه كل إنسان شرارة", s: "بتستنى حاجة تولّعها", c: "#ffb547" },
  { a: 6.3, b: 13.8, t: "كورس تفاعلي بيفتح له باب", s: "كل درس بيتحوّل لقدرة جواه", c: "#3fd0c9" },
  { a: 14.3, b: 21.8, t: "وعمل خيري بيدفّي قلب", s: "إيد اتمدّت… فنور اتشعل", c: "#ff6b8a" },
  { a: 22.3, b: 26.8, t: "والأثر ما بيقفش", s: "كل قلب منوّر بينوّر اللي حواليه", c: "#eef0ff" },
  { a: 27.2, b: 99, t: "اعمل أثر.", s: "ممكن تبدأ النهاردة", c: "#ffb547" },
];

export default function AtharYabqaVideo() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const capTRef = useRef<HTMLHeadingElement>(null);
  const capSRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x070a18, 1);

    const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const sm = (t: number, a: number, b: number) => {
      const x = clamp((t - a) / (b - a));
      return x * x * (3 - 2 * x);
    };
    const eo = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
    const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
    const rng = (seed: number) => () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0e1f);
    const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 200);
    const world = new THREE.Group();
    scene.add(world);

    /* shared glow texture */
    const glowTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const x = c.getContext("2d")!;
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.25, "rgba(255,255,255,.45)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const glow = (color: number, size: number) => {
      const m = new THREE.SpriteMaterial({
        map: glowTex,
        color,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        fog: false,
      });
      const s = new THREE.Sprite(m);
      s.scale.setScalar(size);
      return s;
    };
    const rr = (x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) => {
      x.beginPath();
      x.moveTo(a + r, b);
      x.arcTo(a + w, b, a + w, b + h, r);
      x.arcTo(a + w, b + h, a, b + h, r);
      x.arcTo(a, b + h, a, b, r);
      x.arcTo(a, b, a + w, b, r);
      x.closePath();
    };

    /* lights */
    scene.add(new THREE.AmbientLight(0x6a76c0, 2.2));
    const key = new THREE.DirectionalLight(0xaab6ff, 2.4);
    key.position.set(3, 4, 6);
    scene.add(key);

    /* stars */
    const stars = (() => {
      const r = rng(7);
      const n = 700;
      const p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const u = r() * TAU;
        const v = Math.acos(2 * r() - 1);
        const d = 28 + r() * 40;
        p[i * 3] = d * Math.sin(v) * Math.cos(u);
        p[i * 3 + 1] = d * Math.sin(v) * Math.sin(u);
        p[i * 3 + 2] = d * Math.cos(v);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      const s = new THREE.Points(
        g,
        new THREE.PointsMaterial({
          map: glowTex,
          color: 0xaab4ff,
          size: 0.9,
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      scene.add(s);
      return s;
    })();

    /* hero: the person */
    const hero = new THREE.Group();
    world.add(hero);
    const heroMat = new THREE.MeshStandardMaterial({
      color: 0x2a2440,
      emissive: AMBER,
      emissiveIntensity: 0.2,
      roughness: 0.45,
      metalness: 0.1,
    });
    const heroMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), heroMat);
    const heroWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, 2),
      new THREE.MeshBasicMaterial({ color: 0xffd58a, wireframe: true, transparent: true, opacity: 0.18 }),
    );
    const heroGlow = glow(AMBER, 6);
    const heroLight = new THREE.PointLight(AMBER, 1, 24, 2);
    hero.add(heroMesh, heroWire, heroGlow, heroLight);

    /* scene 1: the spark */
    const P0 = new THREE.Vector3(-7, 4.5, -3);
    const P1 = new THREE.Vector3(-2.5, 5.5, 3);
    const P2 = new THREE.Vector3(-0.75, 0.55, 0.75);
    const bez = (u: number, out: THREE.Vector3) => {
      const a = (1 - u) * (1 - u);
      const b = 2 * (1 - u) * u;
      const c = u * u;
      return out.set(a * P0.x + b * P1.x + c * P2.x, a * P0.y + b * P1.y + c * P2.y, a * P0.z + b * P1.z + c * P2.z);
    };
    const sparkCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff1cf }),
    );
    const sparkGlow = glow(0xffd58a, 1.6);
    world.add(sparkCore, sparkGlow);
    const trail: THREE.Sprite[] = [];
    for (let k = 0; k < 8; k++) {
      const tg = glow(0xffc46b, 1);
      world.add(tg);
      trail.push(tg);
    }

    /* scene 2: course cards */
    const cardTex = (i: number) => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 170;
      const x = c.getContext("2d")!;
      x.fillStyle = "#0f1a33";
      rr(x, 4, 4, 248, 162, 14);
      x.fill();
      x.strokeStyle = "#3fd0c9";
      x.lineWidth = 3;
      x.stroke();
      x.fillStyle = "#3fd0c9";
      rr(x, 18, 18, 90, 10, 5);
      x.fill();
      x.fillStyle = "#2a3a66";
      rr(x, 18, 36, 150, 8, 4);
      x.fill();
      x.fillStyle = "rgba(63,208,201,.18)";
      x.beginPath();
      x.arc(62, 102, 30, 0, TAU);
      x.fill();
      x.fillStyle = "#3fd0c9";
      x.beginPath();
      x.moveTo(53, 87);
      x.lineTo(53, 117);
      x.lineTo(78, 102);
      x.closePath();
      x.fill();
      for (let k = 0; k < 3; k++) {
        const y = 78 + k * 22;
        const done = k < (i % 3) + 1;
        x.strokeStyle = done ? "#ffb547" : "#2a3a66";
        x.lineWidth = 3;
        x.beginPath();
        x.arc(140, y, 7, 0, TAU);
        x.stroke();
        if (done) {
          x.beginPath();
          x.moveTo(136, y);
          x.lineTo(139, y + 3);
          x.lineTo(145, y - 4);
          x.stroke();
        }
        x.fillStyle = "#2a3a66";
        rr(x, 158, y - 4, 70 - ((i + k) % 3) * 14, 8, 4);
        x.fill();
      }
      x.fillStyle = "#1d2a4d";
      rr(x, 18, 142, 220, 8, 4);
      x.fill();
      x.fillStyle = "#ffb547";
      rr(x, 18, 142, 22 + 196 * ((i + 2) / 10), 8, 4);
      x.fill();
      return new THREE.CanvasTexture(c);
    };
    const cards: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; g: THREE.Sprite }[] = [];
    for (let i = 0; i < 8; i++) {
      const cm = new THREE.MeshBasicMaterial({ map: cardTex(i), transparent: true, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), cm);
      const cg = glow(TEAL, 2.6);
      cg.material.opacity = 0.22;
      cg.position.z = -0.05;
      mesh.add(cg);
      world.add(mesh);
      cards.push({ mesh, mat: cm, g: cg });
    }

    /* scene 3: the heart of giving */
    const NN = 18;
    const heartPts: THREE.Vector3[] = [];
    for (let i = 0; i < NN; i++) {
      const th = (i / NN) * TAU;
      const s = Math.sin(th);
      heartPts.push(
        new THREE.Vector3(
          0.15 * 16 * s * s * s,
          0.15 * (13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) + 0.37,
          -0.8,
        ),
      );
    }
    const DIM = new THREE.Color(0x414a85);
    const ROSEC = new THREE.Color(ROSE);
    const AMBC = new THREE.Color(AMBER);
    const tmpC = new THREE.Color();
    type NodeT = {
      core: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      glow: THREE.Sprite;
      pos: THREE.Vector3;
      ta: number;
      arr: number;
      pulse: number;
      lit: number;
    };
    const nodes: NodeT[] = [];
    const orbs: { m: THREE.Mesh; g: THREE.Sprite }[] = [];
    const lines: THREE.Line[] = [];
    for (let i = 0; i < NN; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x414a85 });
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat);
      core.position.copy(heartPts[i]);
      const gl = glow(0x414a85, 0.9);
      gl.position.copy(heartPts[i]);
      world.add(core, gl);
      const ta = 14.9 + i * 0.36;
      nodes.push({ core, mat, glow: gl, pos: heartPts[i], ta, arr: ta + 0.9, pulse: 0, lit: 0 });
      const om = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 10),
        new THREE.MeshBasicMaterial({ color: AMBER }),
      );
      const og = glow(AMBER, 0.9);
      world.add(om, og);
      orbs.push({ m: om, g: og });
      const lg = new THREE.BufferGeometry().setFromPoints([heartPts[i], heartPts[(i + 1) % NN]]);
      const ln = new THREE.Line(
        lg,
        new THREE.LineBasicMaterial({
          color: ROSE,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      world.add(ln);
      lines.push(ln);
    }

    /* scene 4: the spreading galaxy */
    const GN = 260;
    const galTilt = new THREE.Group();
    let galPts: THREE.Points;
    const gs = new Float32Array(GN * 3);
    const gf = new Float32Array(GN * 3);
    const gp = new Float32Array(GN * 3);
    const gc = new Float32Array(GN * 3);
    const gb = new Float32Array(GN * 3);
    const ga = new Float32Array(GN);
    (() => {
      const r = rng(21);
      const pal = [new THREE.Color(AMBER), new THREE.Color(TEAL), new THREE.Color(ROSE), new THREE.Color(0xffffff)];
      for (let i = 0; i < GN; i++) {
        const f = i / GN;
        const rad = 2.4 + Math.pow(f, 0.7) * 9.5;
        const ang = f * 7 + (i % 3) * TAU / 3 + (r() - 0.5) * 0.5;
        gf[i * 3] = Math.cos(ang) * rad;
        gf[i * 3 + 1] = (r() - 0.5) * 0.8;
        gf[i * 3 + 2] = Math.sin(ang) * rad;
        const h = heartPts[i % NN];
        gs[i * 3] = h.x * 0.7;
        gs[i * 3 + 1] = h.y * 0.7;
        gs[i * 3 + 2] = h.z * 0.7;
        const c = pal[Math.floor(r() * r() * 4) % 4];
        gb[i * 3] = c.r;
        gb[i * 3 + 1] = c.g;
        gb[i * 3 + 2] = c.b;
        ga[i] = 22.3 + f * 4.2;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(gp, 3));
      g.setAttribute("color", new THREE.BufferAttribute(gc, 3));
      galPts = new THREE.Points(
        g,
        new THREE.PointsMaterial({
          map: glowTex,
          size: 0.9,
          vertexColors: true,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      galPts.frustumCulled = false;
      galTilt.rotation.x = 0.9;
      galTilt.rotation.z = 0.12;
      galTilt.add(galPts);
      world.add(galTilt);
    })();

    /* shock rings */
    const ringGeo = new THREE.RingGeometry(0.94, 1, 96);
    const ringMesh = (color: number) =>
      new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
    const ringEvents = [
      { t: 4.4, c: AMBER, r: 5, d: 1.6, m: ringMesh(AMBER) },
      { t: 9.3, c: TEAL, r: 5, d: 1.6, m: ringMesh(TEAL) },
      { t: 11.6, c: TEAL, r: 6, d: 1.6, m: ringMesh(TEAL) },
      { t: 13.8, c: 0xffffff, r: 9, d: 2, m: ringMesh(0xffffff) },
      { t: 22.2, c: ROSE, r: 10, d: 2.4, m: ringMesh(ROSE) },
      { t: 24.6, c: AMBER, r: 13, d: 2.4, m: ringMesh(AMBER) },
    ];
    ringEvents.forEach((e) => scene.add(e.m));
    const ripples: { m: THREE.Mesh; t0: number }[] = [];
    const ripple = (pos: THREE.Vector3, color: number) => {
      const m = ringMesh(color);
      m.position.copy(pos);
      scene.add(m);
      ripples.push({ m, t0: performance.now() });
    };

    /* captions */
    let capIdx = -1;
    const updateCaption = (t: number) => {
      let idx = -1;
      for (let i = 0; i < CAPS.length; i++) {
        if (t >= CAPS[i].a && t < CAPS[i].b) {
          idx = i;
          break;
        }
      }
      if (idx !== capIdx) {
        capIdx = idx;
        if (idx >= 0 && capTRef.current && capSRef.current) {
          capTRef.current.textContent = CAPS[idx].t;
          capSRef.current.textContent = CAPS[idx].s;
          capTRef.current.style.color = CAPS[idx].c;
        }
      }
      if (capRef.current) {
        capRef.current.style.opacity = idx < 0 ? "0" : String(Math.min(sm(t, CAPS[idx].a, CAPS[idx].a + 0.6), 1 - sm(t, CAPS[idx].b - 0.6, CAPS[idx].b)));
      }
    };

    /* scene state as a pure function of time */
    const heroG = (t: number) =>
      0.18 +
      0.6 * sm(t, 4.3, 5) +
      0.5 * sm(t, 6.5, 13.8) +
      1.3 * Math.exp(-Math.pow((t - 13.9) / 0.35, 2)) +
      0.06 * Math.sin(t * 3);
    const V = new THREE.Vector3();
    const W = new THREE.Vector3();
    const update = (t: number) => {
      const now = performance.now();
      stars.rotation.y = t * 0.01;

      const g = heroG(t);
      const hs = 1 + 0.35 * sm(t, 6.5, 13.8) + 0.12 * Math.exp(-Math.pow((t - 13.9) / 0.3, 2));
      hero.scale.setScalar(hs * (1 + 0.015 * Math.sin(t * 3)));
      heroMat.emissiveIntensity = 0.2 + g * 0.5;
      heroGlow.scale.setScalar(3.5 + g * 3);
      (heroGlow.material as THREE.SpriteMaterial).opacity = clamp(0.2 + g * 0.45);
      heroLight.intensity = g * 2;
      heroWire.rotation.y = t * 0.4;
      heroWire.rotation.x = t * 0.15;

      /* spark */
      const x = clamp((t - 1.2) / 3.2);
      const u = Math.pow(x, 1.7);
      const sa = sm(t, 0.2, 0.8) * (1 - sm(t, 4.2, 4.5));
      bez(u, V);
      V.y += Math.sin(t * 2) * 0.15 * (1 - sm(t, 1, 1.4));
      sparkCore.position.copy(V);
      sparkGlow.position.copy(V);
      sparkCore.scale.setScalar(Math.max(0.0001, sa * (1 + 0.2 * Math.sin(t * 9))));
      sparkGlow.scale.setScalar(Math.max(0.0001, 1.6 * sa));
      for (let k = 0; k < trail.length; k++) {
        const uk = Math.max(0, u - (k + 1) * 0.035);
        bez(uk, V);
        V.y += Math.sin(t * 2) * 0.15 * (1 - sm(t, 1, 1.4));
        trail[k].position.copy(V);
        trail[k].scale.setScalar(Math.max(0.0001, (1 - k / 8) * sa * (x > 0 ? 1 : 0)));
        trail[k].material.opacity = 0.6;
      }

      /* cards */
      const ab = sm(t, 12.3, 13.9);
      for (let i = 0; i < cards.length; i++) {
        const cd = cards[i];
        const p = clamp((t - (6.2 + i * 0.32)) / 1.8);
        const ang = (i / 8) * TAU + t * 0.55 + (1 - eo(p)) * 2.5;
        const rad = lerp(lerp(11, 3, eo(p)), 0.4, ab);
        const yy = Math.sin(i * 1.7 + t * 0.8) * 0.7 * (1 - ab);
        cd.mesh.position.set(Math.cos(ang) * rad, yy, Math.sin(ang) * rad);
        const sc = eo(p) * (1 - ab);
        cd.mesh.visible = sc > 0.01;
        cd.mesh.scale.setScalar(Math.max(0.0001, sc));
        cd.mesh.lookAt(0, yy * 0.5, 0);
        cd.mat.opacity = clamp(p * 2);
      }

      /* heart nodes, orbs, lines */
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const ap = sm(t, 14 + i * 0.04, 14.8 + i * 0.04);
        n.lit = sm(t, n.arr, n.arr + 0.4);
        const burst = t > n.arr ? Math.exp(-(t - n.arr) / 0.35) : 0;
        const pulse = n.pulse ? Math.exp(-(now - n.pulse) / 1000 / 0.4) : 0;
        n.core.visible = n.glow.visible = ap > 0.01;
        n.core.scale.setScalar(Math.max(0.0001, ap * (0.6 + 0.5 * n.lit + 0.9 * burst + 0.8 * pulse)));
        n.mat.color.copy(DIM).lerp(ROSEC, n.lit);
        n.glow.material.color.copy(n.mat.color);
        n.glow.scale.setScalar(Math.max(0.0001, 0.5 * ap + 0.9 * n.lit + 0.9 * burst + 0.8 * pulse));
        n.glow.material.opacity = 0.15 * ap + 0.75 * n.lit;

        const o = orbs[i];
        const q = (t - n.ta) / 0.9;
        o.m.visible = o.g.visible = q > 0 && q < 1;
        if (o.m.visible) {
          const uo = sm(q, 0, 1);
          V.copy(n.pos).normalize().multiplyScalar(1.1);
          W.copy(n.pos);
          V.lerp(W, uo);
          V.y += Math.sin(uo * Math.PI) * 0.6;
          o.m.position.copy(V);
          o.g.position.copy(V);
          tmpC.copy(AMBC).lerp(ROSEC, uo);
          (o.m.material as THREE.MeshBasicMaterial).color.copy(tmpC);
          o.g.material.color.copy(tmpC);
        }
      }
      for (let i = 0; i < lines.length; i++) {
        (lines[i].material as THREE.LineBasicMaterial).opacity = 0.55 * nodes[i].lit * nodes[(i + 1) % NN].lit;
      }

      /* galaxy */
      galTilt.visible = t > 22.2;
      if (galTilt.visible) {
        galPts.rotation.y = (t - 22) * 0.1;
        for (let i = 0; i < GN; i++) {
          const pp = clamp((t - ga[i]) / 1.8);
          const e = eo(pp);
          const j = i * 3;
          gp[j] = lerp(gs[j], gf[j], e);
          gp[j + 1] = lerp(gs[j + 1], gf[j + 1], e);
          gp[j + 2] = lerp(gs[j + 2], gf[j + 2], e);
          const b = clamp(pp * 3) * (0.7 + 0.3 * Math.sin(t * 2.2 + i * 1.3));
          gc[j] = gb[j] * b;
          gc[j + 1] = gb[j + 1] * b;
          gc[j + 2] = gb[j + 2] * b;
        }
        galPts.geometry.attributes.position.needsUpdate = true;
        galPts.geometry.attributes.color.needsUpdate = true;
      }

      updateCaption(t);
    };

    /* camera: cinematic path plus the viewer's own drag */
    let uYaw = 0;
    let uPitch = 0;
    const placeCamera = (t: number) => {
      let D = 7.5 - sm(t, 0, 5) + 1.5 * sm(t, 5.5, 9) - sm(t, 14, 16) + 10 * sm(t, 22, 29.5);
      D *= Math.max(1, 1.15 / camera.aspect);
      const yaw = 0.35 * Math.sin(t * 0.22) + 0.5 * sm(t, 22, 30) + uYaw;
      const pitch = 0.12 + 0.1 * sm(t, 22, 30) + uPitch;
      camera.position.set(D * Math.sin(yaw) * Math.cos(pitch), D * Math.sin(pitch), D * Math.cos(yaw) * Math.cos(pitch));
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
    };
    const updateRings = (t: number) => {
      ringEvents.forEach((e) => {
        const p = (t - e.t) / e.d;
        if (p < 0 || p > 1) {
          e.m.visible = false;
          return;
        }
        e.m.visible = true;
        e.m.scale.setScalar(lerp(1.2, e.r, eo(p)));
        (e.m.material as THREE.MeshBasicMaterial).opacity = 0.8 * Math.pow(1 - p, 1.5);
        e.m.quaternion.copy(camera.quaternion);
      });
      const now = performance.now();
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const p = (now - r.t0) / 1600;
        if (p >= 1) {
          scene.remove(r.m);
          (r.m.material as THREE.Material).dispose();
          ripples.splice(i, 1);
          continue;
        }
        r.m.scale.setScalar(lerp(0.3, 4, eo(p)));
        (r.m.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - p);
        r.m.quaternion.copy(camera.quaternion);
      }
    };

    /* sizing */
    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    window.addEventListener("resize", resize);
    resize();

    /* drag to orbit, tap to ripple */
    let drag: { x: number; y: number; moved: number } | null = null;
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
      ray.setFromCamera(ndc, camera);
      const objs: THREE.Object3D[] = [heroMesh, ...nodes.map((n) => n.core)].filter((o) => o.visible);
      const hit = ray.intersectObjects(objs, false)[0];
      if (!hit) return;
      const o = hit.object;
      const wp = new THREE.Vector3();
      o.getWorldPosition(wp);
      if (o === heroMesh) {
        ripple(wp, AMBER);
      } else {
        ripple(wp, ROSE);
        for (let i = 0; i < nodes.length; i++) {
          if (nodes[i].core === o) nodes[i].pulse = performance.now();
        }
      }
    };
    const onDown = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {
        /* ignore */
      }
      stage.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      uYaw -= dx * 0.006;
      uPitch = clamp(uPitch + dy * 0.004, -0.4, 0.7);
    };
    const onUp = (e: PointerEvent) => {
      if (drag && drag.moved < 6) pick(e);
      drag = null;
      stage.style.cursor = "";
    };
    const onCancel = () => {
      drag = null;
      stage.style.cursor = "";
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);

    /* autoplay, continuous loop */
    let t = 0;
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      if (t >= DUR) {
        t = 0;
        capIdx = -1;
      }
      if (!drag) {
        uYaw *= Math.pow(0.2, dt);
        uPitch *= Math.pow(0.2, dt);
      }
      update(t);
      placeCamera(t);
      updateRings(t);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      scene.traverse((obj) => {
        const o = obj as THREE.Mesh;
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => m.dispose());
        }
      });
      glowTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="absolute inset-0 cursor-grab overflow-hidden"
      style={{ background: "#0a0e1f", touchAction: "pan-y" }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="مشهد ثلاثي الأبعاد متحرك: كرة مضيئة تمثّل إنسان، بطاقات كورسات تدور حواليها، ثم يتشكّل قلب من العطاء، وينتشر الأثر كمجرّة"
        className="absolute inset-0 block h-full w-full"
      />
      <div
        ref={capRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070a18]/90 to-transparent px-5 pb-5 pt-14 text-center"
        style={{ opacity: 0 }}
      >
        <h2 ref={capTRef} className="text-[clamp(1.2rem,4vw,2rem)] font-bold leading-tight" />
        <p ref={capSRef} className="mt-1 text-sm text-[#a3abd0]" />
      </div>
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-[11px] text-white/70 backdrop-blur">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ffb547]" />
        أثر يبقى • يتكرر تلقائيًا
      </div>
    </div>
  );
}
