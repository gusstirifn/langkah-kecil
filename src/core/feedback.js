// Umpan balik visual yang menghormati setelan animasi anak dan "kurangi gerakan" perangkat.
import { getSettings } from './storage.js';

export function motionOk() {
  return getSettings().animation && !document.documentElement.classList.contains('reduce-motion');
}

/** Elemen muncul dengan membesar lembut. Tanpa animasi → langsung tampil. */
export function appear(el, delay = 0) {
  if (!motionOk()) return;
  el.animate(
    [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }],
    { duration: 400, delay, easing: 'ease-out', fill: 'backwards' }
  );
}
