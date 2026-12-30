/* Interactive walkthrough. Only the sample data is editable. No user code is evaluated or transmitted. */
(() => {
  const paths = {
    sidebar:'M3 4h18v16H3z M10 4v16 M6 8h1 M6 11h1',
    folder:'M2 6h7l2 2h11v11H2z M2 10h20',
    code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
    notebook:'M6 3h14v18H6z M3 7h5m-5 5h5m-5 5h5m5-10h4',
    csv:'M3 4h18v16H3z M3 9h18M3 14h18M9 9v11m6-11v11',
    pdf:'M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6m-6 4h4',
    image:'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M15 8h.5',
    run:'M7 4l13 8-13 8z',
    ai:'M11 5q1 9 8 9-7 0-8 8-1-8-8-8 7 0 8-9z M19 2v6m-3-3h6',
    term:'M2 5h20v14H2z M6 9l3 3-3 3m6 0h5',
    close:'m6 6 12 12m0-12L6 18',
    arrow:'m7 10 5 5 5-5'
  };
  const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24" class="i-'+key+'"><path d="'+paths[key]+'"/></svg>';
  const initial = () => ({
    values:[20,20.3,20.6,20.9,21.7], file:'code', right:'pdf', sidebar:true,
    terminal:false, result:null, notebook:null, ascending:null, text:false, brightness:50
  });
  let state = initial();
  const compact = matchMedia('(max-width: 760px)');
  const t = (ja,en) => document.documentElement.lang === 'ja' ? ja : en;
  const files = () => ({code:'main.cpp',notebook:'analysis.ipynb',csv:'samples.csv',
    pdf:t('センサー仕様.pdf','Sensor specs.pdf'),image:'wave.pgm'});
  const mean = () => state.values.reduce((a,b)=>a+Math.round(b*10),0)/(state.values.length*10);
  const btn = (action, name, symbol) => '<button type="button" data-action="'+action+'" title="'+name+'" aria-label="'+name+'">'+icon(symbol)+'</button>';
  const number = i => '<input type="number" aria-label="'+t('測定値 ','Reading ')+(i+1)+'" data-index="'+i+'" value="'+state.values[i].toFixed(1)+'" min="-99" max="999" step="0.1">';
  function editor() {
    const lines = [
      '<em>#include</em> <b>&lt;iostream&gt;</b>',
      '<em>#include</em> <b>&lt;numeric&gt;</b>',
      '<em>#include</em> <b>&lt;vector&gt;</b>', '',
      '<em>int</em> <strong>main</strong>() {',
      '  <i>// '+t('センサーAの測定値 (°C)','Sensor A readings (°C)')+'</i>',
      '  std::vector&lt;<em>double</em>&gt; data {',
      '    '+[0,1,2].map(number).join(', ')+',',
      '    '+[3,4].map(number).join(', '),
      '  };','',
      '  <em>auto</em> sum = std::<strong>accumulate</strong>(',
      '    data.<strong>begin</strong>(), data.<strong>end</strong>(), <u>0.0</u>);',
      '  <em>auto</em> avg = sum / data.<strong>size</strong>();','',
      '  std::cout &lt;&lt; <b>"Sensor A: "</b>',
      '            &lt;&lt; avg &lt;&lt; <b>" °C"</b>;',
      '  <em>return</em> <u>0</u>;', '}'
    ];
    return '<div class="code">'+lines.map((l,i)=>'<div><small>'+(i+1)+'</small>'+l+'</div>').join('')+'</div>';
  }
  function table() {
    const vals=state.values.map((v,i)=>[i,v]);
    if(state.ascending!==null) vals.sort((a,b)=>(a[1]-b[1])*(state.ascending?1:-1));
    const time=i=>'10:'+String(i*3).padStart(2,'0');
    if(state.text) return '<pre>time,sensor_A\n'+vals.map(([i,v])=>time(i)+','+v.toFixed(1)).join('\n')+'</pre>';
    return '<table><thead><tr><th>'+t('時刻','Time')+'</th><th><button data-action="sort">'+
      t('温度','Temperature')+' (°C) '+(state.ascending===null?'↕':state.ascending?'↑':'↓')+'</button></th></tr></thead><tbody>'+
      vals.map(([i])=>'<tr><td>'+time(i)+'</td><td>'+number(i)+'</td></tr>').join('')+'</tbody></table>';
  }
  function notebook() {
    return '<div class="notebook"><h3>'+t('センサーAの平均温度','Average temperature')+'</h3><p>'+
      t('測定値を合計し、測定回数で割ります。','Divide the sum by the number of readings.')+
      '</p><div class="formula">x̄ = ⅕ ∑ xᵢ</div><div class="cell">'+btn('run',t('セルを実行','Run cell'),'run')+
      '<pre><em>from</em> statistics <em>import</em> mean\n\ndata = [\n    '+state.values.slice(0,3).map(v=>v.toFixed(1)).join(', ')+',\n    '+
      state.values.slice(3).map(v=>v.toFixed(1)).join(', ')+'\n]\n<strong>print</strong>(mean(data))</pre></div><output aria-live="polite">'+
      (state.notebook===null?'':state.notebook)+'</output></div>';
  }
  function reference() {
    if(state.right==='ai')return '<div class="answer"><small>'+t('回答例','Example response')+'</small><p>'+
      t('このコードは何を計算してる？','What does this code calculate?')+'</p><h3>'+
      t('平均温度は ','The mean is ')+mean()+' °C</h3>'+
      t('5回分の測定値を足して、件数で割っています。最初の値を変えて、もう一度実行してみてください。','It adds five readings and divides by five. Change the first value and run again to see the difference.')+
      '<pre>sum / data.size()</pre></div>';
    if(state.right==='image')return '<div class="wave"><canvas width="480" height="360"></canvas><label>'+t('明るさ','Brightness')+
      '<input type="range" value="'+state.brightness+'" aria-label="'+t('明るさ','Brightness')+'"></label></div>';
    return '<div class="sheet"><small>SensorLog　 /　 Data Sheet　　　v 1.2</small><h3>'+t('温度センサー','Temperature sensor')+'</h3><p>'+
      t('3分間隔で温度を測定。単位は摂氏（°C）。','Record a reading every three minutes in degrees Celsius.')+'</p><h4>'+
      t('サンプリングデータ','Sample data')+'</h4><table><thead><tr><th>'+t('時刻','Time')+'</th><th>A</th><th>B</th><th>C</th></tr></thead>'+
      '<tbody><tr><td>10:00</td><td>20.0</td><td>22.0</td><td>23.4</td></tr><tr><td>10:03</td><td>20.3</td><td>22.3</td><td>23.7</td></tr><tr><td>10:06</td><td>20.6</td><td>22.6</td><td>24.0</td></tr></tbody></table><h4>'+
      t('データ形式','Data format')+'</h4>CSV　/　UTF-8　/　3 channels</div>';
  }
  function render(focus) {
    const area=document.querySelector('.workspace');
    if(!area)return;
    const s=state, names=files(), mobile=compact.matches;
    const visibleRight=s.right && (!mobile || s.mobileRight);
    const title=names[s.file];
    const list=Object.keys(names).map(k=>'<button type="button" data-action="'+k+'" aria-pressed="'+(k===(visibleRight && mobile?s.right:s.file))+'">'+icon(k)+names[k]+'</button>').join('');
    const toolbar = s.file==='csv'?btn('toggle',s.text?t('表で表示','Show table'):t('テキストで表示','Show text'),s.text?'csv':'code'):
      btn('run',t('サンプルを実行','Run sample'),'run');
    const terminal = '<div class="console"><button data-action="terminal" aria-expanded="'+s.terminal+'">'+icon('term')+t('ターミナル','Terminal')+icon('arrow')+'</button>'+
      (s.terminal?'<output aria-live="polite">'+(s.result===null?'$ _':'$ clang++ main.cpp && ./a.out\nSensor A: '+s.result+' °C')+'</output>':'')+'</div>';
    area.innerHTML='<div class="tree" '+(mobile||s.sidebar?'':'hidden')+'><strong>'+icon('folder')+'SensorLog</strong>'+list+'</div>'+
      '<div class="editor-pane" '+(mobile&&visibleRight?'hidden':'')+'><div class="tools">'+(mobile?'':btn('sidebar',t('ファイル一覧','Toggle files'),'sidebar'))+
      '<span>'+icon(s.file)+title+'</span>'+toolbar+(!visibleRight?btn('ai',t('アシスタントの回答例','Sample assistant response'),'ai'):'')+
      '</div><div class="content">'+(s.file==='csv'?table():s.file==='notebook'?notebook():editor())+'</div>'+terminal+'</div>'+
      (visibleRight?'<div class="ref-pane"><div class="tools"><span>'+icon(s.right)+(names[s.right]||t('アシスタント','Assistant'))+'</span>'+
        (s.right==='ai'?'':btn('ai',t('アシスタントの回答例','Sample assistant response'),'ai'))+btn('close',t('閉じる','Close'),'close')+'</div><div class="content">'+reference()+'</div></div>':'');
    const canvas=area.querySelector('canvas');
    if(canvas) {
      const ctx=canvas.getContext('2d'), image=ctx.createImageData(480,360);
      for(let i=0;i<image.data.length;i+=4){
        const x=i/4%480-240,y=Math.floor(i/1920)-175;
        const c=128+126*Math.sin(Math.hypot(x,y)*.084+1.9*Math.sin(3*Math.atan2(x,y)));
        image.data.set([c,c,c,255],i);
      }
      ctx.putImageData(image,0,0);
      canvas.style.filter='brightness('+s.brightness*2+'%)';
    }
    document.querySelector('.demo-note').hidden=false;
    document.querySelector('.hint').textContent=mobile&&visibleRight?t('ファイル名をタップして切り替えられます。','Tap a filename to switch views.'):
      s.file==='code'?t('数値を変えて ▶ で平均を計算。別のファイルも開けます。','Change a number, then press ▶ for the mean. Try another file, too.'):
      s.file==='csv'?t('温度の見出しで並べ替え。値はコードと連動します。','Sort by temperature. Edited values carry over to the code.'):
      t('セルの ▶ で平均を計算できます。','Press ▶ in the cell to calculate the mean.');
    if(focus) area.querySelector('[data-action="'+focus+'"]')?.focus({preventScroll:true});
  }
  function action(k,keyboard) {
    const s=state;
    if(k==='reset')state=initial();
    if(k==='sidebar')s.sidebar=!s.sidebar;
    if(['code','csv','notebook'].includes(k)){s.file=k;s.mobileRight=false;s.terminal=false;}
    if(['pdf','image','ai'].includes(k)){s.right=k;s.mobileRight=true;}
    if(k==='close'){s.right=null;s.mobileRight=false;}
    if(k==='terminal')s.terminal=!s.terminal;
    if(k==='toggle')s.text=!s.text;
    if(k==='sort')s.ascending=!s.ascending;
    if(k==='run'){
      if(s.file==='notebook')s.notebook=Number(mean());
      else{s.terminal=true;s.result=Number(mean());}
    }
    render(keyboard?(k==='close'?s.file:k):null);
    if(k==='run') {
      const output=document.querySelector('.workspace output:not(:empty)');
      if(output)output.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  }
  document.addEventListener('orime-language',()=>render());
  compact.addEventListener('change',()=>render());
  document.addEventListener('click',e=>{
    const btn=e.target.closest('#tour button');
    if(btn)action(btn.dataset.action||'reset',e.detail===0);
  });
  document.addEventListener('input',e=>{
    const field=e.target;
    if(field.matches('.workspace input[type=range]')){
      state.brightness=+field.value;
      document.querySelector('.wave canvas').style.filter='brightness('+state.brightness*2+'%)';
    }
    if(!field.matches('.workspace input[data-index]')||!field.value||!field.validity.valid)return;
    state.values[field.dataset.index]=field.valueAsNumber;
    state.result=state.notebook=null;
    document.querySelectorAll('.workspace output').forEach(o=>o.textContent='');
    const answer=document.querySelector('.answer');
    if(answer)answer.parentNode.innerHTML=reference();
  });
  document.addEventListener('change',e=>{
    if(e.target.matches('.workspace input[data-index]')) e.target.value=state.values[e.target.dataset.index].toFixed(1);
  });
})();
