(() => {
  const views = new WeakMap();
  let state = 'start';
  let previous = 'start';
  const files = [
    ['notebook','analysis.ipynb'], ['config','config.json'], ['code','main.cpp'],
    ['make','Makefile'], ['python','plot.py'], ['readme','README.md'],
    ['csv','samples.csv'], ['header','sensor.hpp'], ['document','sensors.pdf']
  ];

  function connect() {
    const tour = document.querySelector('#tour');
    if (!tour) return;
    if (views.has(tour)) return views.get(tour)();
    const t = (ja,en) => document.documentElement.lang === 'ja' ? ja : en;
    const stage = tour.querySelector('.stage');
    const controls = stage.querySelector('.targets');
    const cover = stage.querySelector('.screen');
    const picture = cover.querySelector('img');
    const labels = {
      ...Object.fromEntries(files),
      start: t('main.cpp と sensors.pdf','main.cpp and sensors.pdf'),
      sidebar: t('ファイル一覧の切り替え','Toggle files'),
      pdf: 'sensors.pdf',
      assistant: t('アシスタント','Assistant'),
      csv: t('samples.csv を表で表示','Show samples.csv as a table'),
      text: t('samples.csv をテキストで表示','Show samples.csv as text'),
      readme: t('README.md のプレビュー','Preview README.md'),
      markdown: t('README.md のソース','README.md source'),
      terminal: t('ターミナル','Terminal'),
      result: t('main.cpp の実行例','Sample run of main.cpp')
    };
    const dialog = tour.querySelector('dialog');
    const full = dialog.querySelector('img');
    const gallery = Array.from(dialog.querySelectorAll('option'), option => ({
      src: new URL(option.value, document.baseURI).href, label: option.text
    }));
    let slides, index;
    function show(i) {
      index = (i + slides.length) % slides.length;
      const slide = slides[index];
      full.src = full.parentElement.href = slide.src;
      full.alt = slide.label;
      dialog.querySelector('figcaption').textContent = slide.label + '　' + (index + 1) + ' / ' + slides.length;
    }
    cover.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const pos = gallery.findIndex(slide => slide.src === cover.href);
      slides = pos < 0 ? [{src: cover.href, label:picture.alt}, ...gallery] : gallery;
      show(Math.max(0,pos));
      dialog.showModal();
    });
    dialog.querySelector('.previous').onclick = () => show(index - 1);
    dialog.querySelector('.next').onclick = () => show(index + 1);
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });

    // Keep the native picture breakpoints and fetch just the current window.
    const layouts = [...cover.querySelectorAll('source,img')].map(node => ({
      node, media: matchMedia(node.media || 'all'), base:node.srcset || node.getAttribute('src'),
      width: +node.getAttribute('width') / 2, height: +node.getAttribute('height') / 2
    }));
    const layout = () => layouts.find(item => item.media.matches);
    const frame = width => state === 'pdf' && width !== 525 ? 'start' : state;
    // A drawer covers the editor on small windows, but hides the sidebar on large ones.
    matchMedia('(max-width:974px)').addEventListener('change', () => {
      if (tour.isConnected && state === 'sidebar') go(previous);
    });
    function render() {
      if (!tour.isConnected) return;
      for (const {node,base,width} of layouts) {
        const key = frame(width);
        const path = key === 'start' ? base : base.replace('.webp','-'+key+'.webp');
        const attr = node === picture ? 'src' : 'srcset';
        if (node.getAttribute(attr) !== path) node.setAttribute(attr,path);
      }
      if (picture.complete && picture.naturalWidth) position();
    }
    picture.addEventListener('error', () => {
      if (tour.isConnected && state !== 'start') go('start');
    });
    function go(key) {
      if (key === 'sidebar' && state !== 'sidebar') previous = state;
      state = key;
      render();
    }

    // Bounds are in points from Orime's captured UIWindow, scaled with its image.
    function position() {
      if (!tour.isConnected || !picture.currentSrc) return;
      const {width:w,height:h} = layout();
      const key = frame(w);
      if (!picture.currentSrc.endsWith(w+'x'+h+(key === 'start' ? '' : '-'+key)+'.webp')) return;
      const compact = w === 525, overlay = w < 975;
      const drawer = key === 'sidebar';
      const side = overlay ? (drawer ? 300 : 0) : drawer ? 0 : w === 1024 ? 216 : 250;
      const top = overlay ? 38 : 60;
      const split = ['start','pdf','terminal','result','assistant','sidebar'].includes(key);
      const right = split && !compact ? (w+side)/2 : w;
      const bar = ['terminal','result'].includes(key);
      const active = controls.contains(document.activeElement) ? document.activeElement.dataset.action : null;
      const buttons = document.createDocumentFragment();
      const close = t('タブを閉じる','Close tab');
      function hit(name, to, x,y,width,height, label=labels[to]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.action = name;
        button.setAttribute('aria-label',label);
        button.style.cssText = 'left:'+100*x/w+'%;top:'+100*y/h+'%;width:'+100*width/w+'%;height:'+100*height/h+'%';
        button.onclick = () => go(to);
        if (name === 'dismiss') button.className = name;
        buttons.append(button);
      }
      const back = t('ファイル一覧を閉じる','Close file list');
      if (side) {
        files.forEach(([file,name],i) => {
          let to = file;
          if (file === 'code' && (split || key === 'document')) to = 'start';
          if (file === 'document' && (split || key === 'code')) to = compact ? 'pdf' : 'start';
          hit(file,to,6,top+80+i*40,side-12,40,name);
        });
      }
      if (overlay && drawer) {
        hit('dismiss',previous,side,0,w-side,h,back);
      } else {
        const tab = (name,to,x,width,label) => hit(name,to,x,top-25,width,50,label);
        tab('sidebar',drawer ? previous : 'sidebar',side,62,
          side ? back : t('ファイル一覧を開く','Open file list'));
        if (key === 'assistant') {
          const end = compact ? w-62 : Math.min(w-62,right+380);
          tab('pdf-tab',compact ? 'pdf':'start',compact ? 68:right,end-210-(compact ? 68:right),'sensors.pdf');
          tab('close-assistant','start',end-52,52,close);
        } else if (split) {
          const pdfX = compact ? 214 : right;
          tab('main-tab','start',side+62,106,'main.cpp');
          tab('close-main','document',side+168,46,close+' main.cpp');
          tab('pdf-tab',compact ? 'pdf':'document',pdfX,116,'sensors.pdf');
          tab('close-pdf','code',pdfX+116,48,close+' sensors.pdf');
        } else {
          tab('close-file','start',side+62,180,t('コードとPDFに戻る','Return to code and PDF'));
        }
        if (key !== 'assistant') tab('assistant','assistant',w-62,62);
        if (['start','sidebar','code','terminal','result'].includes(key)) {
          tab('run','result',right-(right === w ? 100 : 56),48);
        }
        if (key === 'csv' || key === 'text') tab('table',key === 'csv' ? 'text':'csv',w-102,48);
        if (key === 'readme' || key === 'markdown') tab('markdown',key === 'readme' ? 'markdown':'readme',w-102,48);
        if (bar) {
          const y = h - (h-top-46)*0.32;
          hit('collapse','start',side,y-4,right-side,54,t('ターミナルを閉じる','Close terminal'));
        } else {
          hit('terminal','terminal',side,h-62,right-side,62);
        }
      }
      cover.href = picture.currentSrc;
      picture.alt = drawer ? (overlay ? t('ファイル一覧','File list') : t('サイドバーを閉じた画面','Sidebar hidden')) : labels[key];
      stage.dataset.view = key;
      controls.replaceChildren(buttons);
      if (active) (controls.querySelector('[data-action="'+active+'"]') || cover).focus({preventScroll:true});
      const status = stage.querySelector('.announcement');
      if (status.textContent !== picture.alt) status.textContent = picture.alt;
    }
    picture.addEventListener('load',position);
    picture.draggable = false;
    cover.draggable = false;
    navigation(stage, step => {
      const narrow = layout().width === 525;
      const list = ['start',narrow ? 'pdf':'document','notebook','csv','result','assistant'];
      const current = {markdown:'readme',text:'csv',terminal:'result',sidebar:previous}[state] || state;
      go(list[(Math.max(0,list.indexOf(current))+step+list.length)%list.length]);
    });
    navigation(dialog, step => show(index+step));
    views.set(tour,render);
    render();
  }

  function navigation(element, advance) {
    element.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      advance(event.key === 'ArrowRight' ? 1 : -1);
    });
    let start, swiped = false;
    element.addEventListener('pointerdown', event => {
      swiped = false;
      start = event.isPrimary && event.button === 0 ? event : null;
    });
    element.addEventListener('pointercancel', () => { start = null; });
    element.addEventListener('pointerup', event => {
      if (!start || event.pointerId !== start.pointerId) return;
      const dx = event.clientX - start.clientX, dy = event.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(36,Math.abs(dy)*1.5)) {
        swiped = true;
        advance(dx < 0 ? 1 : -1);
      }
    });
    element.addEventListener('click', event => {
      if (!swiped || !event.detail) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      swiped = false;
    },true);
  }
  document.addEventListener('orime-language',connect);
  connect();
})();
