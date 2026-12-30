const R = Math.random, TAU = Math.PI * 2;
const pick = (a) => a[R() * a.length | 0];
function scene(cv, layer) {
  const g = cv.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dots = Array.from({ length: layer === "snow" ? 90 : 220 }, () => ({ x: R(), y: R(), r: 0.4 + R() * (layer === "snow" ? 1.6 : 0.8), s: 0.01 + R() * 0.03, p: R() * TAU }));
  const tree = Array.from({ length: 5200 }, () => {
    const h = Math.sqrt(R()), deco = R() < 0.06;
    return {
      h,
      a: R() * TAU,
      r: h * 148 * (0.72 + 0.28 * (h * 7 % 1)) * (0.55 + 0.45 * Math.sqrt(R())),
      s: deco ? 5 : 1.4 + R() * 1.4,
      c: deco ? pick(["#ff9ec4", "#ffe27a", "#9fe8ff", "#fff"]) : pick(["#3fbf85", "#6fe3ac", "#a8f5cc", "#2f9e74", "#e6ffb8"]),
      sx: (R() - 0.5) * 900,
      sy: (R() - 0.5) * 500
    };
  });
  const gifts = [[-58, "#d9b8ff"], [12, "#ffb35c"], [88, "#9fd8ff"]].flatMap(([x, c]) => Array.from({ length: 140 }, () => ({ x: +x + (R() - 0.5) * 44, y: 135 + R() * 34, c })));
  const flies = [[-164, -85, 25, "#b9a2ff"], [82, -82, 36, "#a8f0e0"], [216, -33, 29, "#ffe08a"], [146, -4, 22, "#ffbd80"], [67, 2, 22, "#e6a8e0"], [-194, 47, 23, "#9fd8ff"]];
  const wing = Array.from({ length: 150 }, (_, i) => {
    const up = i < 100, t = R() * TAU, k = i % 4 ? 1 : R();
    return { x: ((up ? 0.52 : 0.36) + (up ? 0.5 : 0.32) * Math.cos(t)) * k, y: ((up ? -0.28 : 0.42) + (up ? 0.42 : 0.3) * Math.sin(t) - (up ? 0.25 * Math.cos(t) : 0)) * k };
  });
  // outline points, then spread dots evenly (by length on the edge, by area inside)
  const edge = Array.from({ length: 600 }, (_, i) => {
    const t = i / 600 * TAU
    return [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]
  })
  const len = [0]
  edge.forEach((p, i) => { const q = edge[(i + 1) % 600]; len.push(len[i] + Math.hypot(q[0] - p[0], q[1] - p[1])) })
  const onEdge = () => { const d = R() * len[600]; return edge[len.findIndex((l) => l >= d) % 600] }
  const inside = (x, y) => edge.reduce((c, [x1, y1], i) => {
    const [x2, y2] = edge[(i + 1) % 600]
    return (y1 > y) !== (y2 > y) && x < x1 + (y - y1) / (y2 - y1) * (x2 - x1) ? !c : c
  }, false)
  const within = () => { let x, y; do { x = R() * 32 - 16; y = R() * 30 - 13 } while (!inside(x, y)); return [x, y] }
  const love = Array.from({ length: 4600 }, (_, i) => {
    const rim = i % 3 === 0, [x, y] = rim ? onEdge() : within()
    return { x: x + (R() - .5) * .5, y: y + (R() - .5) * .5,
      s: rim ? 1.8 + R() * 1.6 : 1.2 + R() * 1.8, c: pick(['#ff4d7a', '#ff6f95', '#ff94b0', '#e8305f', '#ffd1dc']), p: R() * TAU, sx: (R() - .5) * 900, sy: (R() - .5) * 500 }
  })
  let raf = 0, born = 0, beat = 0;
  const dot = (x, y, s, c, a = 1) => {
    g.globalAlpha = a;
    g.fillStyle = c;
    g.fillRect(x - s / 2, y - s / 2, s, s);
  };
  const draw = (ms) => {
    const t = still ? 0 : ms / 1e3, w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio, 2);
    if (cv.width !== w * d || cv.height !== h * d) {
      cv.width = w * d;
      cv.height = h * d;
    }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    for (const p of dots) {
      g.globalAlpha = layer === "snow" ? 0.8 : 0.35 + 0.45 * Math.abs(Math.sin(t + p.p));
      g.fillStyle = "#e8eeff";
      g.beginPath();
      g.arc(p.x * w + Math.sin(t / 2 + p.p) * 8, layer === "snow" ? (p.y + t * p.s) % 1 * h : p.y * h, p.r, 0, TAU);
      g.fill();
    }
    if (layer === "back" && stage !== "pass") {
      const u = cv.parentElement.querySelector(".unit").offsetWidth / 100;
      g.translate(w / 2, h / 2);
      g.scale(u, u);
      if (stage === "tree") {
        born ||= ms;
        const q = still ? 1 : Math.min(1, (ms - born) / 2500), e = 1 - (1 - q) ** 3;
        const glow = g.createRadialGradient(0, 30, 0, 0, 30, 190);
        glow.addColorStop(0, "#3fbf8040");
        glow.addColorStop(1, "#3fbf8000");
        g.fillStyle = glow;
        g.fillRect(-200, -160, 400, 390);
        g.globalCompositeOperation = "lighter";
        for (const p of tree) {
          const a = p.a + t * 0.5, x = Math.cos(a) * p.r, y = -95 + p.h * 245;
          dot(p.sx + (x - p.sx) * e, p.sy + (y - p.sy) * e, p.s, p.c, 0.8 + 0.2 * Math.sin(a));
        }
        for (const p of gifts) dot(p.x * e, p.y, 2.4, p.c, e);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = e;
        g.fillStyle = "#fff3b0";
        g.shadowColor = "#ffe680";
        g.shadowBlur = 18;
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 6 : 14, a = i * Math.PI / 5 - Math.PI / 2;
          g.lineTo(Math.cos(a) * r * (0.3 + 0.7 * Math.abs(Math.cos(t * 1.5))), -103 + Math.sin(a) * r);
        }
        g.fill();
        g.shadowBlur = 0;
      }
      if (stage === "heart") {
        beat ||= ms
        const q = still ? 1 : Math.min(1, (ms - beat) / 2200), e = 1 - (1 - q) ** 3, z = 11.5 * (1 + .04 * Math.max(0, Math.sin(t * 4)) ** 3)
        g.globalCompositeOperation = "lighter"
        for (const p of love) dot(p.sx + (p.x * z - p.sx) * e, p.sy + (p.y * z - 30 - p.sy) * e, p.s, p.c, .65 + .35 * Math.sin(t * 2 + p.p))
        g.globalCompositeOperation = "source-over"
      }
      flies.forEach(([x, y, s, c], i) => {
        const fx = x + Math.sin(t * 0.6 + i * 2) * 18, fy = y + Math.cos(t * 0.8 + i) * 12, f = 0.4 + 0.6 * Math.abs(Math.sin(t * 5 + i));
        for (const p of wing) for (const m of [-1, 1]) dot(fx + m * p.x * s * f, fy + p.y * s, 1.4, c, stage === "card" ? 0.25 : 0.9);
      });
    }
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
}
