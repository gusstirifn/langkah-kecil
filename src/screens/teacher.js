// Panel Guru / Orang Tua.
// Dibuka dengan menahan gembok 3 detik, lalu menjawab soal penjumlahan.
// Fase 2: kelola profil anak. Pengaturan per anak & riwayat progres menyusul di Fase 5.
import { h, icon } from '../core/dom.js';
import { face, iconButton, topBar } from '../core/ui.js';
import { getProfiles, addProfile, removeProfile, AVATAR_COLORS } from '../core/storage.js';
import { go } from '../core/router.js';

export function teacherScreen() {
  const el = h('section', { class: 'screen teacher' });
  const bar = topBar(iconButton('back', 'Kembali', () => go('home')), h('h1', {}, 'Panel Guru'));
  el.append(bar);

  const body = h('div', { class: 'teacher-body' });
  el.append(body);
  showGate(body);
  return { el };
}

function showGate(body) {
  const a = 3 + Math.floor(Math.random() * 6);
  const b = 2 + Math.floor(Math.random() * 7);
  const input = h('input', { type: 'number', inputmode: 'numeric', id: 'gate-answer', class: 'text-input', autocomplete: 'off' });
  const msg = h('p', { class: 'hint', role: 'status' });

  const form = h(
    'form',
    {
      class: 'panel clay gate',
      onSubmit: (e) => {
        e.preventDefault();
        if (Number(input.value) === a + b) showProfiles(body);
        else {
          msg.textContent = 'Jawaban belum tepat. Coba lagi.';
          input.value = '';
          input.focus();
        }
      }
    },
    h('label', { for: 'gate-answer', class: 'gate-q' }, `Untuk pendamping: berapa ${a} + ${b}?`),
    input,
    h('button', { type: 'submit', class: 'btn clay-sm blue' }, 'Masuk'),
    msg
  );
  body.replaceChildren(form);
  setTimeout(() => input.focus(), 50);
}

function showProfiles(body) {
  let picked = AVATAR_COLORS[getProfiles().length % AVATAR_COLORS.length];

  const list = h(
    'ul',
    { class: 'profile-list' },
    getProfiles().map((p) =>
      h(
        'li',
        { class: 'profile-row clay-sm' },
        face(p.color, 56, 'face-sm'),
        h('span', { class: 'row-name' }, p.name),
        h(
          'button',
          {
            type: 'button',
            class: 'icon-btn small white',
            'aria-label': `Hapus profil ${p.name}`,
            onClick: () => {
              if (confirmDelete(p.name)) {
                removeProfile(p.id);
                showProfiles(body);
              }
            }
          },
          icon('trash', 24)
        )
      )
    )
  );

  const nameInput = h('input', { id: 'new-name', class: 'text-input', maxlength: '20', placeholder: 'Nama panggilan anak', autocomplete: 'off', required: true });

  const swatches = h(
    'div',
    { class: 'swatches', role: 'radiogroup', 'aria-label': 'Warna avatar' },
    AVATAR_COLORS.map((c) => {
      const sw = h('button', {
        type: 'button',
        class: 'swatch ball' + (c === picked ? ' selected' : ''),
        style: { backgroundColor: c },
        role: 'radio',
        'aria-checked': String(c === picked),
        'aria-label': `Warna ${c}`,
        onClick: () => {
          picked = c;
          swatches.querySelectorAll('.swatch').forEach((s) => {
            const on = s === sw;
            s.classList.toggle('selected', on);
            s.setAttribute('aria-checked', String(on));
          });
        }
      });
      return sw;
    })
  );

  const form = h(
    'form',
    {
      class: 'panel clay add-form',
      onSubmit: (e) => {
        e.preventDefault();
        if (!nameInput.value.trim()) return;
        addProfile(nameInput.value, picked);
        showProfiles(body);
      }
    },
    h('h2', {}, 'Tambah anak'),
    h('label', { for: 'new-name' }, 'Nama'),
    nameInput,
    h('span', { class: 'label' }, 'Warna avatar'),
    swatches,
    h('button', { type: 'submit', class: 'btn clay-sm blue' }, icon('plus', 24), 'Simpan')
  );

  body.replaceChildren(
    h(
      'div',
      { class: 'teacher-grid' },
      h(
        'div',
        { class: 'panel clay' },
        h('h2', {}, 'Profil anak'),
        getProfiles().length ? list : h('p', { class: 'hint' }, 'Belum ada profil. Tambahkan di sebelah kanan.'),
        h('p', { class: 'hint' }, 'Data hanya tersimpan di perangkat ini.')
      ),
      form
    )
  );
}

function confirmDelete(name) {
  // confirm() bawaan cukup untuk panel guru (bukan untuk anak).
  return window.confirm(`Hapus profil ${name} beserta progresnya?`);
}
