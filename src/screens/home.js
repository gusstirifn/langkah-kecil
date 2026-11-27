// Layar 1: Pilih Profil
import { h } from '../core/dom.js';
import { face, mascot, iconButton, holdButton, topBar } from '../core/ui.js';
import { getProfiles, setActiveProfile } from '../core/storage.js';
import { say } from '../core/audio.js';
import { go } from '../core/router.js';

export function homeScreen() {
  const profiles = getProfiles();
  const intro = 'Siapa yang main hari ini?';

  const logo = h('div', { class: 'logo' }, h('span', { class: 'ball logo-ball clay-sm' }), h('span', {}, 'Langkah Kecil'));
  const lock = holdButton('lock', 'Panel guru, tahan 3 detik', () => go('guru'));

  const cards = profiles.map((p) =>
    h(
      'button',
      {
        class: 'profile-card clay',
        type: 'button',
        onClick: () => {
          setActiveProfile(p.id);
          say(null, `Halo, ${p.name}!`);
          go('menu');
        }
      },
      face(p.color, 150),
      h('span', { class: 'profile-name' }, p.name)
    )
  );

  const content = profiles.length
    ? h('div', { class: 'profile-grid' }, cards)
    : h(
        'div',
        { class: 'empty-state clay' },
        h('p', { class: 'empty-title' }, 'Belum ada profil anak.'),
        h('p', {}, 'Guru atau orang tua: tahan tombol gembok di pojok kanan atas selama 3 detik untuk menambahkan profil.')
      );

  const el = h(
    'section',
    { class: 'screen' },
    topBar(logo, null, lock),
    h(
      'div',
      { class: 'heading-row' },
      h('h1', {}, intro),
      iconButton('sound', 'Dengarkan', () => say('instruksi-pilih-profil', intro), 'yellow')
    ),
    content,
    mascot(profiles.length ? 'Halo! Ketuk fotomu, ya.' : 'Halo! Aku Kiki.')
  );

  return { el };
}
