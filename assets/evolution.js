/* Two independent outcomes from one trial. Scores come from the validation
   table. The diagram illustrates the promotion rule and HSTU memory path. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const compact=matchMedia('(max-width: 700px)');
  const hstu=window.RSEBenchData.tasks.find(t=>t.id==='hstu');
  const board=$('evo-board');
  let ui, round=2, node=-1, inView=!('IntersectionObserver' in window);
  let enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const centers=['#268269','#d45920'];

  // Both lobes meet at the same tangent. The second lobe runs in the
  // opposite direction, carrying a memory back to the proposal phase.
  function orbit(mobile){
    const [w,h]=mobile?[360,490]:[1000,344];
    function line(i){
      if(mobile)return 'M180 245 C111 207 '+(54-i)+' 193 '+(54-i)+' 126 C'+(54-i)+' 72 113 '+(36-i)+' 180 '+(36-i)+
        ' S'+(306+i)+' 72 '+(306+i)+' 126 C'+(306+i)+' 193 249 207 180 245';
      return 'M500 172 C394 '+(105-i)+' 344 '+(48-i)+' 231 '+(48-i)+' C132 '+(48-i)+' '+(78-i)+' 105 '+(78-i)+
        ' 172 C'+(78-i)+' 239 132 '+(296+i)+' 231 '+(296+i)+' C344 '+(296+i)+' 394 '+(239+i)+' 500 172';
    }
    const reverse=mobile?'rotate(180 180 245)':'translate(1000 0) scale(-1 1)';
    return `<svg class="evo-orbits" viewBox="0 0 ${w} ${h}" aria-hidden="true" preserveAspectRatio="none">
      ${centers.map((color,k)=>{
        const arrows=mobile?[[89,64,-37],[271,64,37]]:[[124,83,143],[124,261,37],[401,105,-143]];
        const arrow=arrows.map(([x,y,a])=>`<path d="M-4 -5L3 0L-4 5" transform="translate(${x} ${y}) rotate(${a})" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
        const strands=Array.from({length:17},(_,i)=>`<path d="${line((i-8)*(mobile?1.45:2.1))}" opacity="${.12+.18*Math.sin(i/16*Math.PI)}" stroke-width="0.8"/>`).join('');
        const pulse=[0,1].map(()=>`<g class="evo-light">
          <circle r="12" opacity=".11"/><circle r="7" opacity=".19"/><circle r="4.2" stroke="white" stroke-width="1.6"/>
        </g>`).join('');
        return `<g transform="${k?reverse:''}" stroke="${color}" fill="none">
          <path fill="${color}" opacity=".034" d="${line(0)}" stroke="none"/>
          ${strands}<path class="evo-guide" d="${line(0)}" stroke-width="1.2" stroke-opacity=".72"/>
          ${arrow}<g class="evo-pulses" fill="${color}" stroke="none">${pulse}</g></g>`;
      }).join('')}
    </svg>`;
  }

  function coreArt(k){
    const plates=[2,1,0].map(i=>`<g transform="translate(0 ${i*10})">
      <path d="M10 27v5l46 21 46-21v-5" stroke="#246c59" fill="${['#5eb59c','#8ac9b1','#c2e3d2'][i]}"/>
      <path d="M56 48v5l46-21v-5Z" fill="#267861" opacity=".38"/>
      <path d="M10 27 56 6l46 21-46 21Z" stroke="#246c59" fill="url(#evo-glass)"/></g>`).join('');
    const net=[[34,27],[56,17],[56,37],[78,27],[56,27]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===4?4:2.6}" fill="#277f65" stroke="#fff"/>`).join('');
    const model=`<defs><linearGradient id="evo-glass" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#effdf1"/><stop offset="1" stop-color="#83d4b7"/></linearGradient></defs>
      ${plates}<path stroke="#28876d" fill="none" d="M34 27l22-10 22 10-22 10Z M34 27h44M56 17v20"/>${net}`;
    const memory=`<g stroke="#b34419" stroke-width="1.45" stroke-linecap="round">
      <path fill="#ea814b" d="M16 29 60 8l34 16 2 30-44 21-36-17Z"/>
      <path fill="#fff0d9" d="M21 42l72-14v24L52 71 21 56Z"/>
      <path fill="none" opacity=".62" d="M55 64l38-18M55 58l38-18M55 52l38-18"/>
      <path fill="#f9a56d" d="M16 29v27q0 4 4 6l32 14v-31Z"/>
      <path fill="#ffce99" d="M16 29 60 8l36 16-44 21Z"/>
      <path fill="#fff3df" d="m29 27 27-13 20 9-27 13Z"/>
      <path fill="none" d="m40 27 17-8m-10 11 12-6"/>
      <path d="M22 36v20l24 11" fill="none" stroke="#ffdbb1" stroke-width="2"/>
      <path fill="#cf501e" d="m70 57 10-5v19l-5-2-5 7Z"/>
      <path fill="#ffbd76" d="M88 1q0 11 11 12-11 1-11 12-1-11-11-12Q87 12 88 1Z"/></g>`;
    return `<svg class="evo-symbol" viewBox="0 0 112 80" fill="none" aria-hidden="true" stroke-width="1.35" stroke-linejoin="round">${k?memory:model}</svg>`;
  }
  function stops(){
    const {tr}=ui;
    return [
      [1,5,'compass',tr('提出方案','Propose'),tr('先确定本轮基线和可改动范围，再检索证据、筛选提案，写下实验计划和通过标准。','Start from the current parent, retrieve evidence and choose a proposal. Fix the budget and checks before editing.')],
      [6,8,'code',tr('实现与训练','Build & train'),tr('在独立工作区修改并训练 HSTU，分别检查代码意图和运行机制。两类检查结果会单独保存。','Edit and train HSTU in an isolated workspace. Save the code-intent and runtime-mechanism checks as separate observations.')],
      [9,10,'chart',tr('评测与分析','Evaluate'),tr('用固定协议给候选打分，再分析差异。满足任务条件且得分增幅超过晋级门槛时，系统才会更换基线。','Score under a fixed protocol and analyze the difference. Only an eligible candidate that clears the promotion margin can replace the parent.')],
      [11,11,'db',tr('选取证据','Collect'),tr('选取验证得分、检查记录和执行过程中的关键事件。检查脚本出错与算法假设失败会分开记录。','Collect scores, check results and execution events. A checker error is recorded separately from evidence against the hypothesis.')],
      [12,12,'spark',tr('提炼经验','Distill'),tr('HSTU 使用反思总结，结合得分和执行证据，说明哪些经验可能适用于下一轮。','HSTU uses Reflective Summary to interpret the score and execution evidence and suggest what to try next.')],
      [13,13,'loop',tr('更新记忆','Remember'),tr('把有来源的经验写入带版本的上下文记忆。下一轮可检索这些经验，13 步研究顺序保持不变。','Publish traceable experience to versioned context memory. The next round can retrieve it while keeping all 13 steps in order.')]
    ];
  }
  function update(){
    const {tr,two,icon,openStep,openResults}=ui;
    const first=round===1, rows=stops(), info=$('evo-detail');
    const before=hstu.values[round-1].toFixed(4), candidate=hstu.values[round].toFixed(4);
    board.querySelectorAll('[data-round]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.round===round));
    board.querySelectorAll('[data-orbit]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.orbit===node));
    $('evo-parent').textContent=first?tr('换用本轮候选','Promote candidate'):tr('保留第一轮模型','Keep round 1 model');
    $('evo-memory').textContent=first?tr('记录提升经验','Learn from the gain'):tr('记录回落经验','Learn from the drop');
    if(node>=0){
      const [a,b,,title,desc]=rows[node];
      info.innerHTML=`<div class="evo-about"><small>STEP${a===b?'':'S'} ${two(a)}${a===b?'':'–'+two(b)}</small><strong>${title}</strong></div>
        <p>${desc}</p><div class="evo-ctas"><button id="evo-step" class="plain">${tr('查看步骤','View step')} ${two(a)}${icon('right')}</button>
        <button class="plain" id="evo-back">${tr('返回轮次对比','Back to scores')}</button></div>`;
      $('evo-step').onclick=()=>openStep(a,node===4?1:0);
      $('evo-back').onclick=()=>{node=-1;update();board.querySelector('[data-round][aria-pressed=true]').focus({preventScroll:true})};
    }else{
      const desc=first?tr('第一轮候选超过初始基线，可以作为下一轮的起点。Agent 同时把实验反馈写入研究记忆。','The first candidate beats the initial baseline and can become the new parent. The agent also records what it learned.'):
         tr('第二轮得分低于第一轮。保留第一轮模型的同时，Agent 仍可将这次回落写入研究记忆。','The second score falls below the first. The agent can keep the first model and still learn from the second trial.');
      info.innerHTML=`<div class="evo-about"><small>${tr('本轮基线 → 候选','Parent → candidate')} · NDCG@10</small><strong>${before} ${icon('right')} <span class="${first?'rise':'fall'}">${candidate}</span></strong></div>
        <p>${desc}</p><button class="plain" id="evo-results">${tr('查看实验结果','See results')}${icon('right')}</button>`;
      $('evo-results').onclick=()=>openResults('hstu');
    }
  }
  // Use the geometry of the rendered paths on both screen orientations.
  // A paused or background page keeps the same static illustration.
  let paths=[], animation=0, last=0, position=.065;
  function particles(){
    for(const {path,length,lights} of paths){
      lights.forEach((light,i)=>{
        const p=path.getPointAtLength(((position+i*.5)%1)*length);
        light.setAttribute('transform','translate('+p.x+' '+p.y+')');
      });
    }
  }
  function tick(now){
    if(last)position=(position+Math.min(80,now-last)/7100)%1;
    last=now;
    particles();
    animation=requestAnimationFrame(tick);
  }
  function sync(){
    if(!ui)return;
    const {icon,tr}=ui;
    cancelAnimationFrame(animation);last=0;
    if(enabled && inView && !document.hidden)animation=requestAnimationFrame(tick);
    const control=$('evo-motion');
    control.innerHTML=icon(enabled?'pause':'play')+ (enabled?tr('暂停动效','Pause motion'):tr('播放动效','Play motion'));
    board.classList.toggle('evo-paused',!enabled || !inView || document.hidden);
  }
  function render(ctx){
    ui=ctx;
    const {tr,icon}=ctx;
    board.innerHTML=`<div class="evo-tools"><span>${icon('db')} HSTU <i>·</i> Amazon Beauty</span>
        <div role="group" aria-label="${tr('选择实验轮次','Select round')}">
          <button data-round="1">${tr('第一轮','Round 1')}</button><button data-round="2">${tr('第二轮','Round 2')}</button></div></div>
      <div class="evo-scene">
        ${orbit(compact.matches)}
        <div class="evo-core evo-model">${coreArt(0)}<h3>${tr('推荐模型','Recommender')}</h3><span id="evo-parent"></span></div>
        <div class="evo-core evo-agent">${coreArt(1)}<h3>${tr('研究方法','Agent methods')}</h3><span id="evo-memory"></span></div>
        ${stops().map(([a,b,i,label],k)=>`<button class="evo-stop" data-orbit="${k}" aria-controls="evo-detail">${icon(i)}${label}</button>`).join('')}
      </div>
      <div id="evo-detail" aria-live="polite"></div>`;
    board.onclick=e=>{
      const r=e.target.closest('[data-round]'), b=e.target.closest('[data-orbit]');
      if(r){round=+r.dataset.round;node=-1;update()}
      if(b){node=node===+b.dataset.orbit?-1:+b.dataset.orbit;update()}
    };
    $('evo-motion').onclick=()=>{enabled=!enabled;sync()};
    paths=Array.from(board.querySelectorAll('.evo-guide'),path=>({
      path,length:path.getTotalLength(),lights:Array.from(path.parentNode.querySelectorAll('.evo-light'))
    }));
    particles();update();sync();
  }
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;sync();
  }).observe(board);
  document.addEventListener('visibilitychange',sync);
  compact.addEventListener('change',()=>{if(ui)render(ui)});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){enabled=false;sync()}});
  window.RSEEvolution={render};
})();
