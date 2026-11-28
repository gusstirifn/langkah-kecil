// Layar Tracing: 5 huruf/angka per sesi, ditelusuri dengan jari.
import { h, icon } from '../core/dom.js';
import { face, iconButton, mascot, setMascotText, topBar } from '../core/ui.js';
import { getActiveProfile, getProgress, getSettings, recordProgress } from '../core/storage.js';
import { say } from '../core/audio.js';
import { go } from '../core/router.js';
import { createTracer } from '../modules/tracing/tracer.js';
import { motionOk } from '../core/feedback.js';
import letters from '../data/letters.json';

const ITEMS_PER_SESSION = 5;
const RETRY_HINT = 'Coba lagi dari angka 1, ya.';
const CAPS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

// Level sesuai SPEC-huruf: kerapatan titik, faktor toleransi, petunjuk arah, isi bawaan.
const LEVELS = {
  1: { dotStep: 6, factor: 1, pathWidth: 16, hint: 'animate', order: [...'LTIEFH147', ...CAPS] },
  2: { dotStep: 12, factor: 0.8, pathWidth: 16, hint: 'arrow', order: [...CAPS, ...'0123456789'] },
  3: { dotStep: 0, factor: 0.65, pathWidth: 4, hint: 'none', order: [...'abcdefghijklmnopqrstuvwxyz'] }
};
const TOLERANCE = { lebar: 12, sedang: 9, sempit: 6 }; // radius dalam unit 0–100

export function tracingScreen(params) {
  const profile = getActiveProfile();
  if (!profile) {
    go('home');
    return { el: h('section', { class: 'screen' }) };
  }
  const settings = getSettings();
  const level = LEVELS[settings.letterLevel] || LEVELS[1];
  const radius = (TOLERANCE[settings.tolerance] || TOLERANCE.lebar) * level.factor;
  // Tanpa animasi: petunjuk animasi diganti panah statis
  const hint = level.hint === 'animate' && !motionOk() ? 'arrow' : level.hint;
  // Bonus Nama: huruf kapital dari nama anak, berurutan seperti nama ditulis
  const nameItems = params.set === 'nama' ? lettersOfName(profile.name) : [];
  const isName = nameItems.length > 0;
  const startHint = isName ? 'Ayo tulis namamu!' : level.dotStep ? 'Mulai dari angka 1, ikuti titiknya.' : 'Mulai dari angka 1, ya.';
  const items = isName ? nameItems : pickItems(profile.id, params.set === 'nama' ? undefined : params.set, settings.letterOrder || level.order);
  let fails = 0; // gagal berturut-turut pada coretan yang sama

  let index = 0;
  let tracer = null;
  let talk = 0; // penanda rangkaian suara; rangkaian lama berhenti bila ada yang baru
  let destroyed = false;

  const dots = items.map(() => h('span'));
  const progress = h('div', { class: 'progress-dots', role: 'img' }, dots);
  const board = h('div', { class: 'trace-board clay' });
  const exampleBall = isName ? face(profile.color, 110) : h('div', { class: 'ball example-ball', 'aria-hidden': 'true' });
  const exampleWord = h('p', { class: 'example-word' });
  const row = mascot(startHint);

  // Rangkai beberapa suara berurutan; berhenti bila rangkaian baru dimulai atau layar ditutup.
  async function sayAll(list) {
    const id = ++talk;
    for (const [name, text] of list) {
      if (id !== talk || destroyed) return;
      await say(name, text);
    }
  }

  function introSounds() {
    const key = items[index];
    const { jenis, contoh } = letters[key];
    if (isName) {
      const letter = [`huruf-${key.toLowerCase()}`, `Ini huruf ${key}.`];
      return index === 0 ? [[null, `Ayo tulis namamu, ${profile.name}.`], letter] : [letter];
    }
    const list = jenis === 'angka'
      ? [[`angka-${key}`, `Ini angka ${contoh.toLowerCase()}.`]]
      : [[`huruf-${key.toLowerCase()}`, `Ini huruf ${key}.`], [`contoh-${key.toLowerCase()}`, `${key}, ${contoh.toLowerCase()}.`]];
    if (index === 0) list.push(level.dotStep ? ['petunjuk-mulai', 'Mulai dari angka satu, ikuti titiknya.'] : [null, 'Mulai dari angka satu, ya.']);
    return list;
  }

  const listen = () => sayAll(introSounds());

  function showItem() {
    const key = items[index];
    const { contoh } = letters[key];
    dots.forEach((d, i) => { d.className = i < index ? 'done' : i === index ? 'current' : ''; });
    progress.setAttribute('aria-label', `Soal ${index + 1} dari ${items.length}`);
    if (isName) {
      // Tampilkan nama utuh; huruf yang sedang ditulis dicetak tebal
      let n = 0;
      exampleWord.replaceChildren(...[...profile.name.toUpperCase()].map((c) => (isNameLetter(c) && n++ === index ? h('b', {}, c) : c)));
    } else {
      exampleBall.style.backgroundColor = ['#FFB38A', '#7CC4F2', '#8ED9B5', '#B9A7F0', '#FFD978'][index % 5];
      // Huruf awal kata dicetak tebal supaya anak melihat hubungan huruf dan kata
      exampleWord.replaceChildren(h('b', {}, contoh[0]), contoh.slice(1));
    }
    setMascotText(row, startHint);
    fails = 0;

    tracer?.destroy();
    tracer = createTracer({
      strokes: letters[key].coretan,
      radius,
      dotStep: level.dotStep,
      pathWidth: level.pathWidth,
      hint,
      animate: motionOk(),
      onStroke(_, result) {
        fails = result.pass ? 0 : fails + 1;
        if (result.pass) {
          setMascotText(row, 'Bagus!');
          sayAll([['sfx-klik', '']]);
        } else {
          setMascotText(row, RETRY_HINT);
          sayAll([['petunjuk-coba-lagi', 'Coba lagi, ya.']]);
          if (fails % 2 === 0) tracer.playHint(); // setelah 2× gagal berturut-turut
        }
      },
      onComplete: finishItem
    });
    board.replaceChildren(tracer.el);
    tracer.playHint();
    listen();
  }

  async function finishItem() {
    const key = items[index];
    recordProgress('huruf', key, true);
    setMascotText(row, 'Hebat!');
    const sound = letters[key].jenis === 'angka' ? [`angka-${key}`, letters[key].contoh] : [`huruf-${key.toLowerCase()}`, key];
    // Jeda minimal supaya huruf yang selesai sempat terlihat walau suara dimatikan
    await Promise.all([sayAll([sound]), new Promise((r) => setTimeout(r, 1200))]);
    if (destroyed) return;
    index++;
    if (index < items.length) showItem();
    else go('pujian', { next: 'menu', again: 'huruf' });
  }

  const el = h(
    'section',
    { class: 'screen trace-screen' },
    topBar(
      iconButton('home', 'Kembali ke menu', () => go('menu')),
      progress,
      iconButton('sound', 'Dengarkan lagi', listen, 'yellow')
    ),
    h(
      'div',
      { class: 'trace-main' },
      board,
      h(
        'div',
        { class: 'trace-side' },
        h('div', { class: 'example-card clay' }, exampleBall, exampleWord),
        h('button', { class: 'listen-btn clay-sm', type: 'button', onClick: listen }, icon('sound'), 'Dengar lagi'),
        row
      )
    )
  );

  showItem();

  return {
    el,
    destroy() {
      destroyed = true;
      tracer?.destroy();
    }
  };
}

const isNameLetter = (c) => Object.hasOwn(letters, c) && letters[c].jenis === 'kapital';
const lettersOfName = (name) => [...name.toUpperCase()].filter(isNameLetter);

// Pilih 5 item mengikuti urutan (guru atau bawaan level); yang paling jarang diselesaikan didahulukan,
// urutan asli tetap dijaga di antara yang sama (sort stabil).
function pickItems(profileId, set, order) {
  const done = getProgress(profileId).huruf || {};
  // Hanya karakter yang datanya ada (urutan guru bisa berisi huruf yang belum dibuat)
  let keys = [...new Set(order)].filter((k) => Object.hasOwn(letters, k));
  if (set) keys = keys.filter((k) => letters[k].jenis === set);
  if (!keys.length) {
    // Cadangan: semua data. Kunci angka ("1") selalu diurutkan JS di depan objek, jadi angka dipindah ke belakang.
    keys = Object.keys(letters).sort((a, b) => (letters[a].jenis === 'angka') - (letters[b].jenis === 'angka'));
    const filtered = keys.filter((k) => letters[k].jenis === set);
    if (filtered.length) keys = filtered;
  }
  return keys
    .sort((a, b) => (done[a]?.selesai || 0) - (done[b]?.selesai || 0))
    .slice(0, ITEMS_PER_SESSION);
}
