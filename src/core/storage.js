// Penyimpanan di perangkat (tanpa akun, tanpa server).
// Semua akses dibungkus try/catch karena localStorage bisa penuh atau diblokir.

const KEY = 'langkah-kecil:v1';

const DEFAULT_SETTINGS = {
  sound: true,        // suara instruksi & pujian
  animation: true,    // animasi maskot dan bintang
  tolerance: 'lebar', // toleransi tracing: lebar | sedang | sempit
  letterLevel: 1,     // 1 Kenal, 2 Ikuti, 3 Mandiri
  letterOrder: null,  // null = urutan bawaan level, atau array mis. ['L','T','I']
  routineLevel: 'mudah', // mudah | sedang | sulit
  tapMode: false      // mode ketuk-ketuk untuk Rutinitas (tanpa menyeret)
};

export const AVATAR_COLORS = ['#7CC4F2', '#FFB38A', '#8ED9B5', '#FFD978', '#B9A7F0', '#FF9FB2'];

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Gagal membaca penyimpanan', err);
  }
  return { profiles: [], progress: {}, activeProfileId: null };
}

let db = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch (err) {
    console.warn('Gagal menyimpan', err);
  }
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---------- Profil ----------
export function getProfiles() {
  return db.profiles;
}

export function addProfile(name, color) {
  const profile = {
    id: newId(),
    name: name.trim().slice(0, 20),
    color: color || AVATAR_COLORS[db.profiles.length % AVATAR_COLORS.length],
    settings: { ...DEFAULT_SETTINGS }
  };
  db.profiles.push(profile);
  save();
  return profile;
}

export function updateProfile(id, changes) {
  const p = db.profiles.find((x) => x.id === id);
  if (!p) return;
  if (changes.settings) p.settings = { ...p.settings, ...changes.settings };
  if (changes.name !== undefined) p.name = changes.name.trim().slice(0, 20);
  if (changes.color) p.color = changes.color;
  save();
}

export function removeProfile(id) {
  db.profiles = db.profiles.filter((x) => x.id !== id);
  delete db.progress[id];
  if (db.activeProfileId === id) db.activeProfileId = null;
  save();
}

export function setActiveProfile(id) {
  db.activeProfileId = id;
  save();
}

export function getActiveProfile() {
  return db.profiles.find((x) => x.id === db.activeProfileId) || null;
}

export function getSettings() {
  const p = getActiveProfile();
  return p ? { ...DEFAULT_SETTINGS, ...p.settings } : { ...DEFAULT_SETTINGS };
}

// ---------- Progres ----------
// module: 'huruf' | 'rutinitas', item: 'A' | 'mandi' | ...
export function recordProgress(module, item, success) {
  const p = getActiveProfile();
  if (!p) return;
  const byProfile = (db.progress[p.id] ||= {});
  const byModule = (byProfile[module] ||= {});
  const entry = (byModule[item] ||= { selesai: 0, percobaan: 0, terakhir: null });
  entry.percobaan += 1;
  if (success) entry.selesai += 1;
  entry.terakhir = new Date().toISOString();
  save();
}

export function getProgress(profileId) {
  return db.progress[profileId] || {};
}
