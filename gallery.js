(() => {
  const bound = new WeakSet();
  function connect() {
    const tour = document.querySelector('#tour');
    if (!tour || bound.has(tour)) return;
    bound.add(tour);
    const cover = tour.querySelector('.screen');
    const picture = cover.querySelector('img');
    const dialog = tour.querySelector('dialog');
    const full = dialog.querySelector('img');
    const slides = Array.from(dialog.querySelectorAll('option'), option => ({
      src: new URL(option.value, document.baseURI).href, label: option.text
    }));
    let index = 0;
    function show(i) {
      index = (i + slides.length) % slides.length;
      const slide = slides[index];
      full.src = full.parentElement.href = slide.src;
      full.alt = slide.label;
      dialog.querySelector('figcaption').textContent = slide.label + '　' + (index + 1) + ' / ' + slides.length;
    }
    picture.addEventListener('load', () => { cover.href = picture.currentSrc; });
    cover.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(Math.max(0, slides.findIndex(slide => slide.src === picture.currentSrc)));
      dialog.showModal();
    });
    dialog.querySelector('.previous').onclick = () => show(index - 1);
    dialog.querySelector('.next').onclick = () => show(index + 1);
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
    dialog.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      show(index + (e.key === 'ArrowRight' ? 1 : -1));
    });
    let start;
    full.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
    full.addEventListener('touchend', e => {
      if (!start || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(40, Math.abs(dy)*1.5)) {
        if (e.cancelable) e.preventDefault();
        show(index + (dx < 0 ? 1 : -1));
      }
    }, {passive:false});
  }
  document.addEventListener('orime-language',connect);
  connect();
})();
