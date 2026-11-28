// Kanvas tracing: menggambar jalur huruf, titik panduan, jejak jari, dan menilai tiap coretan.
// Koordinat data 0–100; kanvas menjaga rasio 1:1 dengan padding 8%.
import { h } from '../../core/dom.js';
import { resample, scoreStroke } from './scoring.js';

const C = { shadow: '#D3DDEB', path: '#F1F5FB', dot: '#B7C4D6', dotDone: '#6CC79A', ink: '#FF8A65', text: '#24324A', arrow: '#5B6B85', hint: '#7CC4F2' };
const FADE_MS = 400;
const HINT_MS = 1500; // animasi petunjuk arah, maksimal 1.5 detik

/**
 * @param {object} o
 * @param {number[][][]} o.strokes  coretan dari letters.json
 * @param {number} o.radius        radius toleransi (unit 0–100)
 * @param {number} [o.dotStep=6]   jarak titik panduan; 0 = tanpa titik
 * @param {boolean} [o.animate=true] false → jejak gagal hilang seketika
 * @param {number} [o.pathWidth=16] tebal jalur huruf (level 3: tipis)
 * @param {'animate'|'arrow'|'none'} [o.hint='none'] petunjuk arah coretan aktif
 * @param {(index:number, result:object) => void} [o.onStroke]
 * @param {() => void} [o.onComplete]
 */
export function createTracer({ strokes, radius, dotStep = 6, animate = true, pathWidth = 16, hint = 'none', onStroke, onComplete }) {
  const canvas = h('canvas', { class: 'tracer-canvas', 'aria-hidden': 'true' });
  const el = h('div', { class: 'tracer' }, canvas);
  const ctx = canvas.getContext('2d');
  const guides = strokes.map((s) => resample(s, 2));
  const dots = strokes.map((s) => (dotStep ? resample(s, dotStep) : []));

  let current = 0;          // indeks coretan yang sedang dikerjakan
  let trace = [];           // jejak jari (unit 0–100)
  let passed = new Set();   // indeks titik panduan yang sudah terlewati
  let pointerId = null;
  let fadeStart = 0;
  let hintStart = 0;        // waktu mulai animasi petunjuk (0 = tidak diputar)
  let raf = 0;
  let box = { w: 0, h: 0, ox: 0, oy: 0, u: 1 };

  const redraw = () => { if (!raf) raf = requestAnimationFrame(draw); };

  const ro = new ResizeObserver(([entry]) => {
    const { width: w, height: hh } = entry.contentRect;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(hh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const side = Math.min(w, hh) * 0.84;
    box = { w, h: hh, ox: (w - side) / 2, oy: (hh - side) / 2, u: side / 100 };
    redraw();
  });
  ro.observe(el);

  const toUnit = (e) => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left - box.ox) / box.u, (e.clientY - r.top - box.oy) / box.u];
  };

  function addPoint(p) {
    const last = trace.at(-1);
    if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.5) return;
    trace.push(p);
    // Titik panduan jadi hijau bila jari lewat dekat (setengah radius, supaya tidak hijau terlalu dini).
    dots[current].forEach((d, i) => {
      if (Math.hypot(d[0] - p[0], d[1] - p[1]) <= radius / 2) passed.add(i);
    });
  }

  function clearTrace() { trace = []; passed = new Set(); fadeStart = 0; }

  function onDown(e) {
    if (pointerId !== null || current >= strokes.length) return; // abaikan jari kedua / setelah selesai
    e.preventDefault();
    hintStart = 0; // anak mulai menulis → hentikan animasi petunjuk
    pointerId = e.pointerId;
    canvas.setPointerCapture(pointerId);
    clearTrace();
    addPoint(toUnit(e));
    redraw();
  }

  function onMove(e) {
    if (e.pointerId !== pointerId) return;
    for (const ev of e.getCoalescedEvents?.() || [e]) addPoint(toUnit(ev));
    redraw();
  }

  function onUp(e) {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    const index = current;
    const result = e.type === 'pointercancel'
      ? { pass: false, coverage: 0, accuracy: 0, directionOk: false }
      : scoreStroke(guides[index], trace, radius);
    if (result.pass) {
      current++;
      clearTrace();
    } else if (animate) {
      fadeStart = performance.now();
    } else {
      clearTrace();
    }
    redraw();
    onStroke?.(index, result);
    if (result.pass && current === strokes.length) onComplete?.();
  }

  function line(pts, color, width, dx = 0, dy = 0) {
    const { ox, oy, u } = box;
    ctx.strokeStyle = color;
    ctx.lineWidth = width * u;
    ctx.beginPath();
    pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](ox + (x + dx) * u, oy + (y + dy) * u));
    if (pts.length === 1) ctx.lineTo(ox + (pts[0][0] + dx) * u + 0.01, oy + (pts[0][1] + dy) * u);
    ctx.stroke();
  }

  function inkLine(pts) {
    line(pts, C.ink, 9);
    ctx.globalAlpha *= 0.4;
    line(pts, '#FFFFFF', 3, -1.2, -1.2); // kilau putih
    ctx.globalAlpha /= 0.4;
  }

  function circle([x, y], r, color) {
    const { ox, oy, u } = box;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ox + x * u, oy + y * u, r * u, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw(now) {
    raf = 0;
    const { u } = box;
    ctx.clearRect(0, 0, box.w, box.h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    strokes.forEach((s) => line(s, C.shadow, pathWidth, 0, 2));
    // Jalur tipis (level 3) pakai warna titik supaya tetap terlihat di papan putih
    strokes.forEach((s) => line(s, pathWidth < 8 ? C.dot : C.path, pathWidth));
    strokes.slice(0, current).forEach(inkLine);

    if (current < strokes.length) {
      dots[current].forEach((d, i) => circle(d, 2, passed.has(i) ? C.dotDone : C.dot));
      if (hint === 'arrow') drawArrow(guides[current]);

      if (trace.length) {
        const alpha = fadeStart ? 1 - (now - fadeStart) / FADE_MS : 1;
        if (alpha <= 0) clearTrace();
        else {
          ctx.globalAlpha = alpha;
          inkLine(trace);
          ctx.globalAlpha = 1;
          if (fadeStart) redraw();
        }
      }

      // Nomor hanya untuk coretan aktif, supaya angka tidak bertumpuk di titik awal yang sama.
      const start = strokes[current][0];
      circle(start, 5, '#FFFFFF');
      ctx.fillStyle = C.text;
      ctx.font = `600 ${6 * u}px Lexend, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(current + 1), box.ox + start[0] * u, box.oy + start[1] * u + 0.4 * u);

      if (hintStart) {
        const t = (now - hintStart) / HINT_MS;
        const g = guides[current];
        if (t >= 1) hintStart = 0;
        else {
          const p = g[Math.round(Math.max(0, t) * (g.length - 1))];
          circle(p, 5.5, '#FFFFFF');
          circle(p, 4, C.hint);
          redraw();
        }
      }
    }
  }

  // Panah statis di awal coretan, menunjuk arah menulis.
  function drawArrow(g) {
    if (g.length < 4) return;
    const { ox, oy, u } = box;
    const a = g[Math.min(4, g.length - 2)];
    const b = g[Math.min(10, g.length - 1)];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const X = (p) => ox + p[0] * u;
    const Y = (p) => oy + p[1] * u;
    ctx.strokeStyle = C.arrow;
    ctx.lineWidth = 2.2 * u;
    ctx.beginPath();
    ctx.moveTo(X(a), Y(a));
    ctx.lineTo(X(b), Y(b));
    for (const side of [-1, 1]) {
      ctx.moveTo(X(b), Y(b));
      ctx.lineTo(X(b) - Math.cos(ang + side * 0.6) * 5 * u, Y(b) - Math.sin(ang + side * 0.6) * 5 * u);
    }
    ctx.stroke();
  }

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    el,
    /** Putar animasi petunjuk arah untuk coretan aktif (hanya bila hint = 'animate'). */
    playHint() {
      if (hint !== 'animate' || current >= strokes.length) return;
      hintStart = performance.now();
      redraw();
    },
    destroy() {
      ro.disconnect();
      cancelAnimationFrame(raf);
    }
  };
}
