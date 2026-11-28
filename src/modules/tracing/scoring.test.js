// Jalankan: node src/modules/tracing/scoring.test.js
import assert from 'node:assert/strict';
import { resample, scoreStroke } from './scoring.js';

const guide = resample([[28, 8], [28, 92]]); // coretan 1 huruf L
const radius = 12; // toleransi "lebar"

// 1. Jejak sempurna → lulus
const perfect = scoreStroke(guide, resample([[28, 8], [28, 92]], 3), radius);
assert.equal(perfect.pass, true, 'jejak sempurna harus lulus');

// 2. Jejak terbalik (bawah → atas) → tidak lulus karena arah
const reversed = scoreStroke(guide, resample([[28, 92], [28, 8]], 3), radius);
assert.equal(reversed.directionOk, false);
assert.equal(reversed.pass, false, 'jejak terbalik tidak boleh lulus');

// 3. Coretan asal (zig-zag di seluruh kotak) → tidak lulus
const scribble = Array.from({ length: 40 }, (_, i) => [50 + 40 * Math.sin(i), 10 + i * 2]);
assert.equal(scoreStroke(guide, scribble, radius).pass, false, 'coretan asal tidak boleh lulus');

console.log('scoring.test.js: 3 kasus lulus');
