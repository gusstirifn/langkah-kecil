// Pemutar suara.
// 1. Coba file rekaman di /audio/<nama>.mp3 (paling jelas, sama di semua tablet).
// 2. Kalau file belum ada, pakai suara bawaan perangkat (Web Speech API, id-ID).
// 3. Kalau suara dimatikan di pengaturan, tidak ada yang diputar.

import { getSettings } from './storage.js';

let current = null;
const missing = new Set(); // file yang sudah terbukti tidak ada

export function stop() {
  if (current) {
    current.pause();
    current = null;
  }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

/**
 * @param {string} name  nama file tanpa ekstensi, mis. 'huruf-a' atau 'pujian-hebat'
 * @param {string} text  teks cadangan yang dibacakan bila rekaman belum ada
 * @returns {Promise<void>} selesai saat suara habis atau dihentikan
 */
export async function say(name, text) {
  if (!getSettings().sound) return;
  stop();

  if (name && !missing.has(name)) {
    try {
      const audio = new Audio(`/audio/${name}.mp3`);
      current = audio;
      await audio.play();
      // Selesai saat habis atau dihentikan, supaya beberapa suara bisa dirangkai berurutan
      return new Promise((resolve) => { audio.onended = audio.onpause = resolve; });
    } catch {
      missing.add(name);
    }
  }
  return speak(text);
}

export function speak(text) {
  if (!text || !('speechSynthesis' in window) || !getSettings().sound) return Promise.resolve();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'id-ID';
  u.rate = 0.85; // sedikit lebih lambat agar mudah dipahami
  u.pitch = 1.1;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang?.startsWith('id'));
  if (voice) u.voice = voice;
  return new Promise((resolve) => {
    u.onend = u.onerror = resolve;
    window.speechSynthesis.speak(u);
  });
}
