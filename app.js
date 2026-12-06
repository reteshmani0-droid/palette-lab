(function (root) {
  'use strict';

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let rgb;
    if (h < 60) rgb = [c, x, 0];
    else if (h < 120) rgb = [x, c, 0];
    else if (h < 180) rgb = [0, c, x];
    else if (h < 240) rgb = [0, x, c];
    else if (h < 300) rgb = [x, 0, c];
    else rgb = [c, 0, x];
    return '#' + rgb.map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  const SCHEMES = {
    analogous: { offsets: [-36, -18, 0, 18, 36], sat: [62, 70, 78, 66, 58], light: [28, 42, 56, 72, 88] },
    complement: { offsets: [0, 14, -14, 180, 194], sat: [76, 68, 56, 74, 62], light: [30, 46, 66, 44, 82] },
    triad: { offsets: [0, 8, 120, 128, 240], sat: [74, 60, 70, 55, 66], light: [32, 52, 42, 70, 84] },
    monochrome: { offsets: [0, 0, 0, 0, 0], sat: [58, 62, 66, 70, 74], light: [22, 38, 54, 70, 88] },
  };

  function buildPalette(random) {
    const rnd = random || Math.random;
    const names = Object.keys(SCHEMES);
    const name = names[Math.floor(rnd() * names.length)];
    const scheme = SCHEMES[name];
    const base = Math.floor(rnd() * 360);
    const colors = scheme.offsets.map((offset, i) =>
      hslToHex(base + offset + Math.floor(rnd() * 9) - 4, scheme.sat[i], scheme.light[i])
    );
    return { name, colors };
  }

  const api = { hslToHex, buildPalette };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PaletteLogic = api;

  if (typeof document === 'undefined') return;

  const KEY = 'palette-lab:last';
  const paletteEl = document.getElementById('palette');
  const schemeEl = document.getElementById('scheme');
  const toastEl = document.getElementById('toast');
  let current = null;
  let locks = [false, false, false, false, false];
  let toastTimer = null;

  function notify(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1600);
  }

  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      notify(message);
    } catch (_) {
      notify('Clipboard unavailable — select the text manually');
    }
  }

  function render() {
    paletteEl.innerHTML = '';
    current.colors.forEach((hex, index) => {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.className = 'swatch';
      swatch.style.background = hex;
      swatch.title = `Copy ${hex}`;
      swatch.setAttribute('aria-label', `Copy color ${hex}`);

      const label = document.createElement('span');
      label.className = 'hex';
      label.textContent = hex;
      swatch.appendChild(label);

      const lock = document.createElement('button');
      lock.type = 'button';
      lock.className = 'lock' + (locks[index] ? ' locked' : '');
      lock.textContent = locks[index] ? '★' : '☆';
      lock.title = locks[index] ? 'Unlock color' : 'Lock color';
      lock.setAttribute('aria-label', lock.title);
      lock.addEventListener('click', (event) => {
        event.stopPropagation();
        locks[index] = !locks[index];
        render();
      });
      swatch.appendChild(lock);

      swatch.addEventListener('click', () => copy(hex, `${hex} copied`));
      paletteEl.appendChild(swatch);
    });
    schemeEl.textContent = current.name;
  }

  function generate() {
    const next = buildPalette();
    current = { name: next.name, colors: next.colors.map((hex, i) => locks[i] ? current.colors[i] : hex) };
    try { localStorage.setItem(KEY, JSON.stringify(current)); } catch (_) { /* storage blocked */ }
    render();
  }

  document.getElementById('generate').addEventListener('click', generate);
  document.getElementById('copy-css').addEventListener('click', () => {
    const vars = current.colors.map((hex, i) => `  --color-${i + 1}: ${hex};`).join('\n');
    copy(`:root {\n${vars}\n}`, 'CSS variables copied');
  });
  document.addEventListener('keydown', (event) => {
    const tag = event.target.tagName;
    if (event.code === 'Space' && tag !== 'BUTTON' && tag !== 'INPUT') {
      event.preventDefault();
      generate();
    }
  });

  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.colors) && saved.colors.length === 5) current = saved;
  } catch (_) { /* corrupt or unavailable storage */ }
  if (!current) current = buildPalette();
  render();
})(typeof globalThis !== 'undefined' ? globalThis : this);
