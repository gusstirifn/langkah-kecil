// Layar pujian: 3 bintang clay + suara pujian, lalu pilih Main lagi atau Menu.
import { h, icon } from '../core/dom.js';
import { iconButton, mascot, topBar } from '../core/ui.js';
import { say } from '../core/audio.js';
import { go } from '../core/router.js';
import { appear } from '../core/feedback.js';
import { getActiveProfile } from '../core/storage.js';

const PRAISES = [
  ['pujian-hebat', 'Hebat!'],
  ['pujian-pintar', 'Pintar!'],
  ['pujian-bagus', 'Bagus sekali!']
];

// params.next = rute tombol Menu, params.again = rute tombol Main lagi (default: next)
export function rewardScreen({ next = 'menu', again = next }) {
  const [sound, text] = PRAISES[Math.floor(Math.random() * PRAISES.length)];
  const praise = () => say(sound, text);
  // Bonus Nama ditawarkan setelah main huruf, bila nama anak berisi huruf A–Z
  const showName = again === 'huruf' && /[a-z]/i.test(getActiveProfile()?.name || '');

  const stars = [0, 1, 2].map((i) => h('span', { class: `star-wrap${i === 1 ? ' mid' : ''}` }, h('span', { class: 'star' })));
  stars.forEach((s, i) => appear(s, i * 400)); // berurutan, total ≤ 2 detik

  const el = h(
    'section',
    { class: 'screen' },
    topBar(
      iconButton('home', 'Kembali ke menu', () => go('menu')),
      null,
      iconButton('sound', 'Dengarkan lagi', praise, 'yellow')
    ),
    h(
      'div',
      { class: 'reward-body' },
      h('div', { class: 'stars', role: 'img', 'aria-label': 'Tiga bintang' }, stars),
      h('h1', { class: 'center' }, text),
      h(
        'div',
        { class: 'reward-actions' },
        h('button', { class: 'btn clay-sm blue', type: 'button', onClick: () => go(again) }, icon('replay', 28), 'Main lagi'),
        showName && h('button', { class: 'btn clay-sm white', type: 'button', onClick: () => go('huruf', { set: 'nama' }) }, icon('pencil', 28), 'Tulis namaku'),
        h('button', { class: 'btn clay-sm white', type: 'button', onClick: () => go(next) }, icon('home', 28), 'Menu')
      )
    ),
    mascot('Kamu hebat sekali!')
  );

  praise();
  return { el };
}
