// Layar sementara untuk modul yang dibangun di Fase 3 dan 4.
import { h } from '../core/dom.js';
import { iconButton, mascot, topBar } from '../core/ui.js';
import { go } from '../core/router.js';

export function comingSoon(title) {
  return () => ({
    el: h(
      'section',
      { class: 'screen' },
      topBar(iconButton('home', 'Kembali ke menu', () => go('menu')), h('h1', {}, title)),
      h('div', { class: 'empty-state clay' }, h('p', { class: 'empty-title' }, 'Sedang dibuat'), h('p', {}, 'Modul ini akan hadir di tahap berikutnya.')),
      mascot('Sebentar lagi, ya!')
    )
  });
}
