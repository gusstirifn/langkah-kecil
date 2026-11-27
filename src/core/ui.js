// Komponen tampilan yang dipakai di banyak layar.
import { h, icon } from './dom.js';

/** Bola clay 3D dengan wajah (avatar anak / maskot). */
export function face(color, size = 150, extraClass = '') {
  return h(
    'div',
    { class: `ball face ${extraClass}`, style: { backgroundColor: color, width: `${size}px`, height: `${size}px` }, 'aria-hidden': 'true' },
    h('span', { class: 'eye left' }),
    h('span', { class: 'eye right' }),
    h('span', { class: 'cheek left' }),
    h('span', { class: 'cheek right' }),
    h('span', { class: 'smile' })
  );
}

/** Maskot "Kiki": bola kuning berdaun + balon kata. */
export function mascot(text, { side = 'left' } = {}) {
  const bubble = h('div', { class: `bubble clay-sm bubble-${side}` }, text);
  const body = h('div', { class: 'mascot' }, h('span', { class: 'leaf' }), face('#FFD978', 104));
  return h('div', { class: `mascot-row mascot-${side}` }, side === 'left' ? [body, bubble] : [bubble, body]);
}

export function setMascotText(row, text) {
  const bubble = row.querySelector('.bubble');
  if (bubble) bubble.textContent = text;
}

/** Tombol ikon bulat/kotak. */
export function iconButton(name, label, onClick, variant = 'white') {
  return h('button', { class: `icon-btn clay-sm ${variant}`, type: 'button', 'aria-label': label, onClick }, icon(name));
}

/** Bar atas: tombol kiri, tengah (opsional), tombol kanan (opsional). */
export function topBar(left, center, right) {
  return h('header', { class: 'top-bar' }, left || h('span', { class: 'spacer' }), center || h('span'), right || h('span', { class: 'spacer' }));
}

/**
 * Tombol yang harus DITAHAN beberapa detik (untuk panel guru),
 * supaya anak tidak membukanya tanpa sengaja.
 */
export function holdButton(name, label, onDone, ms = 3000) {
  const ring = h('span', { class: 'hold-ring' });
  const btn = h('button', { class: 'icon-btn clay-sm white hold-btn', type: 'button', 'aria-label': label }, icon(name), ring);
  let timer = null;

  const begin = (e) => {
    e.preventDefault();
    btn.classList.add('holding');
    ring.style.transitionDuration = `${ms}ms`;
    timer = setTimeout(() => {
      cancel();
      onDone();
    }, ms);
  };
  const cancel = () => {
    clearTimeout(timer);
    btn.classList.remove('holding');
  };

  btn.addEventListener('pointerdown', begin);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, cancel));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  return btn;
}
