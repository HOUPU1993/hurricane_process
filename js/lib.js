// Shared palette, math helpers and the animation registry.
window.ANIM = {};
window.C = {
  bg: "#000", ink: "#e6e8ec", mute: "#8b919c", faint: "#555b66", line: "#23272e", dim: "#15171b",
  amber: "#f2b84b", red: "#e5484d", violet: "#9b7bff", teal: "#2fb7a6", blue: "#5b8def", green: "#3fbf7f",
};
window.U = {
  lerp: (a, b, t) => a + (b - a) * t,
  clamp: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  ease: (t) => 1 - Math.pow(1 - t, 3),
  smooth: (t) => t * t * (3 - 2 * t),
  // Exponential follow: move `cur` toward `target` with time constant `tau` seconds.
  follow: (cur, target, dt, tau = 0.25) => cur + (target - cur) * (1 - Math.exp(-dt / tau)),
  rng(seed = 1) {
    let s = seed % 2147483647 || 1;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  },
  rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  },
  mix(h1, h2, t) {
    const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
    const c = (s) => Math.round(U.lerp((a >> s) & 255, (b >> s) & 255, t));
    return `rgb(${c(16)},${c(8)},${c(0)})`;
  },
  font: (px, w = 400) => `${w} ${px}px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`,
  sans: (px, w = 500) => `${w} ${px}px Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif`,
  // Rounded label pill centred at (x, y); returns its width.
  pill(ctx, text, x, y, { color = C.mute, border = C.line, fill = "#000", size = 11, align = "center" } = {}) {
    ctx.font = U.font(size);
    const w = ctx.measureText(text).width + 18, h = size + 11;
    const bx = align === "left" ? x : align === "right" ? x - w : x - w / 2;
    ctx.fillStyle = fill; ctx.strokeStyle = border; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(bx, y - h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, bx + w / 2, y + 0.5);
    return w;
  },
  text(ctx, s, x, y, { color = C.mute, size = 11, align = "left", base = "alphabetic", sans = false, weight } = {}) {
    ctx.font = sans ? U.sans(size, weight ?? 500) : U.font(size, weight ?? 400);
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
    ctx.fillText(s, x, y);
  },
  // Point along a quadratic curve.
  quad(p0, p1, p2, t) {
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
  },
};
