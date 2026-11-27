// Router sederhana berbasis hash (#/menu, #/huruf, ...).
// Setiap layar adalah fungsi: (params) => { el: HTMLElement, destroy?: () => void }

import { stop } from './audio.js';

const routes = new Map();
let currentScreen = null;
let root = null;

export function register(name, screenFn) {
  routes.set(name, screenFn);
}

export function go(name, params = {}) {
  const query = new URLSearchParams(params).toString();
  location.hash = `#/${name}${query ? '?' + query : ''}`;
}

function parseHash() {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  return { name: path || 'home', params: Object.fromEntries(new URLSearchParams(query || '')) };
}

function render() {
  const { name, params } = parseHash();
  const screenFn = routes.get(name) || routes.get('home');

  stop();
  currentScreen?.destroy?.();
  currentScreen = screenFn(params);

  root.replaceChildren(currentScreen.el);
  currentScreen.el.classList.add('screen-enter');
  window.scrollTo(0, 0);
}

export function start(rootEl) {
  root = rootEl;
  window.addEventListener('hashchange', render);
  render();
}
