// Penilaian coretan — fungsi murni, koordinat 0–100.

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nearest = (p, pts) => Math.min(...pts.map((q) => dist(p, q)));

// Polyline → titik berjarak tetap `step` unit (termasuk titik awal & akhir).
export function resample(points, step = 2) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const n = Math.max(1, Math.ceil(dist(a, b) / step));
    for (let k = 1; k <= n; k++) {
      out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
    }
  }
  return out;
}

export function scoreStroke(guide, trace, radius) {
  if (!trace.length) return { pass: false, coverage: 0, accuracy: 0, directionOk: false };
  const coverage = guide.filter((g) => nearest(g, trace) <= radius).length / guide.length;
  const accuracy = trace.filter((t) => nearest(t, guide) <= radius * 1.5).length / trace.length;
  // Titik (mis. titik huruf i) cukup diketuk: aturan arah & minimal 5 titik tidak berlaku.
  const isDot = guide.every((g) => dist(g, guide[0]) === 0);
  // `<=` supaya coretan tertutup (awal = akhir, mis. O) tetap bisa lulus.
  const directionOk = isDot || dist(trace[0], guide[0]) <= dist(trace[0], guide.at(-1));
  const longEnough = isDot || trace.length >= 5;
  const pass = coverage >= 0.8 && accuracy >= 0.7 && directionOk && longEnough;
  return { pass, coverage, accuracy, directionOk };
}
