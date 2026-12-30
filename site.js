(() => {
  const root = document.documentElement;
  function save(key, value) {
    try { localStorage.setItem('orime-' + key, value); } catch {}
  }
  function read(key) {
    try { return localStorage.getItem('orime-' + key); } catch { return null; }
  }
  const theme = read('appearance');
  if (['dark', 'light'].includes(theme)) root.dataset.theme = theme;
  document.addEventListener('DOMContentLoaded', () => {
    const appearance = document.querySelector('#appearance');
    const label = document.querySelector('.appearance-value');
    const switcher = document.querySelector('.language');
    const brand = document.querySelector('.brand');
    const alt = document.querySelector('#translation');
    const description = document.querySelector('meta[name=description]');
    const data = {
      [root.lang]: {title: document.title, desc: description.content, home: brand.getAttribute('href')},
      [switcher.lang]: alt.dataset
    };
    const controls = document.querySelector('.appearance');
    controls.hidden = false;
    appearance.value = root.dataset.theme || 'auto';
    appearance.addEventListener('change', () => {
      root.dataset.theme = appearance.value;
      save('appearance', appearance.value);
      label.textContent = appearance.selectedOptions[0].text;
    });
    function display(lang) {
      const ja = lang === 'ja';
      if (lang !== root.lang) {
        const details = [...document.querySelectorAll('main details')].map(d => d.open);
        for (const tag of ['main', 'footer']) {
          const current = document.querySelector(tag);
          const replacement = alt.content.querySelector(tag);
          current.replaceWith(replacement);
          alt.content.append(current);
        }
        document.querySelectorAll('main details').forEach((d,i) => d.open = details[i]);
        root.lang = lang;
        document.title = data[lang].title;
        description.content = data[lang].desc;
        document.querySelector('[property="og:title"]').content = document.title;
        document.querySelector('[property="og:description"]').content = description.content;
        brand.href = data[lang].home;
        document.querySelector('nav').setAttribute('aria-label',ja?'メイン':'Main');
        appearance.setAttribute('aria-label',ja?'ページの外観':'Page appearance');
        const labels = ja ? ['自動','ライト','ダーク'] : ['Auto','Light','Dark'];
        labels.forEach((v,i) => appearance.options[i].text = v);
        switcher.lang = ja ? 'en' : 'ja';
        switcher.textContent = ja ? 'English' : '日本語';
        switcher.href = document.querySelector('link[hreflang="'+switcher.lang+'"]').href;
      }
      label.textContent = appearance.selectedOptions[0].text;
      document.dispatchEvent(new Event('orime-language'));
    }
    const requested = new URL(location.href).searchParams.get('lang');
    const initial = requested || (root.lang === 'en' ? 'en' : read('language'));
    display(['ja','en'].includes(initial) ? initial : root.lang);
    switcher.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      save('language',switcher.lang);
      display(switcher.lang);
    });
  });
})();
