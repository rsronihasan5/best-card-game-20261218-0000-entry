// Flourishes: combo banners, lantern sparks, toasts.
export function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2600);
}
export function comboBanner(text) {
  const el = document.createElement('div');
  el.className = 'combo-banner';
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1550);
}
export function sparks(n = 16) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    s.textContent = ['✦', '🏮', '✧', '🪔'][i % 4];
    s.style.left = 42 + Math.random() * 16 + 'vw';
    s.style.top = 46 + Math.random() * 10 + 'vh';
    s.style.setProperty('--dx', (Math.random() * 420 - 210) + 'px');
    s.style.setProperty('--dy', (-80 - Math.random() * 240) + 'px');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1150);
  }
}
