const themeKey = 'orime-appearance';
const root = document.documentElement;
try {
  const theme = localStorage.getItem(themeKey);
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
} catch { /* Storage may be unavailable in private browsing. */ }

document.addEventListener('DOMContentLoaded', () => {
  const select = document.querySelector('nav select');
  select.parentElement.hidden = false;
  select.value = root.dataset.theme || 'auto';
  select.addEventListener('change', () => {
    const theme = select.value;
    root.dataset.theme = theme;
    try {
      if (theme === 'auto') localStorage.removeItem(themeKey);
      else localStorage.setItem(themeKey, theme);
    } catch { /* Keep the selected theme for this page. */ }
  });

  const device = document.querySelector('.ipad');
  if (!device) return;
  const image = device.querySelector('img');
  const buttons = document.querySelectorAll('[data-scene]');
  document.querySelector('figcaption').hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    const name = button.dataset.scene;
    const current = document.getElementById(name);
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    document.querySelectorAll('.scenes article').forEach(article => article.hidden = article !== current);
    const next = new URL(name + '.webp', image.src);
    device.href = image.src = next.href;
    image.alt = current.querySelector('h2').textContent;
  }));
});
