// Layar 2: Menu Modul
import { h } from '../core/dom.js';
import { face, iconButton, topBar } from '../core/ui.js';
import { getActiveProfile } from '../core/storage.js';
import { say } from '../core/audio.js';
import { go } from '../core/router.js';

export function menuScreen() {
  const profile = getActiveProfile();
  if (!profile) {
    go('home');
    return { el: h('section', { class: 'screen' }) };
  }
  const intro = 'Mau main apa?';

  const chip = h('div', { class: 'profile-chip clay-sm' }, face(profile.color, 48, 'face-sm'), h('span', {}, profile.name));

  const hurufCard = h(
    'button',
    {
      class: 'module-card clay yellow',
      type: 'button',
      onClick: () => go('huruf')
    },
    h(
      'div',
      { class: 'tile-row', 'aria-hidden': 'true' },
      h('span', { class: 'letter-tile clay tilt-l', style: { color: '#E8684A' } }, 'A'),
      h('span', { class: 'letter-tile clay tall', style: { color: '#3D8FD1' } }, 'b'),
      h('span', { class: 'letter-tile clay tilt-r', style: { color: '#2E9E6A' } }, '3')
    ),
    h('span', { class: 'module-name' }, 'Huruf & Angka')
  );

  const rutinCard = h(
    'button',
    { class: 'module-card clay mint', type: 'button', onClick: () => go('rutinitas') },
    h(
      'div',
      { class: 'tile-row', 'aria-hidden': 'true' },
      miniCard('#7CC4F2', '1', 'tilt-l'),
      miniCard('#FFB38A', '2', ''),
      miniCard('#B9A7F0', '3', 'tilt-r')
    ),
    h('span', { class: 'module-name' }, 'Rutinitas Harian')
  );

  // Kartu dibacakan saat disentuh, sebelum anak benar-benar memilih (bantu yang belum bisa membaca)
  hurufCard.addEventListener('pointerdown', () => say('menu-huruf', 'Huruf dan angka'));
  rutinCard.addEventListener('pointerdown', () => say('menu-rutinitas', 'Rutinitas harian'));

  const el = h(
    'section',
    { class: 'screen' },
    topBar(
      iconButton('home', 'Ganti anak', () => go('home')),
      chip,
      iconButton('sound', 'Dengarkan', () => say('instruksi-menu', intro), 'yellow')
    ),
    h('h1', { class: 'center' }, intro),
    h('div', { class: 'module-grid' }, hurufCard, rutinCard)
  );

  return { el };
}

function miniCard(color, n, tilt) {
  return h('span', { class: `mini-card clay ${tilt}` }, h('span', { class: 'ball mini-ball', style: { backgroundColor: color } }), h('b', {}, n));
}
