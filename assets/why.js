/* A controlled comparison, not a claim about measured differences. */
(() => {
  'use strict';
  const root=document.getElementById('why-demo');
  let ui, shared=true, selection=1, amount=1, pending=0;
  const q=s=>root.querySelector(s);
  const all=s=>Array.from(root.querySelectorAll(s));
  function join(progress){
    amount=progress;
    // Each branch is anchored to the centre of its selector. The ends
    // converge vertically into a single input and a single evaluation.
    root.style.setProperty('--merge',progress);
    for(const path of all('[data-edge]')){
      const y=path.dataset.edge==='0'?25:75;
      const a=y+(50-y)*progress, back=path.dataset.side==='out';
      path.setAttribute('d',back?
        'M0 '+y+' C52 '+y+' 48 '+a+' 100 '+a:
        'M0 '+a+' C52 '+a+' 48 '+y+' 100 '+y);
    }
  }
  function move(target){
    cancelAnimationFrame(pending);
    if(ui.motion.matches||document.hidden||amount===target){join(target);return}
    const initial=amount, start=performance.now();
    function tick(t){
      const f=Math.min(1,Math.max(0,(t-start)/570));
      join(initial+(target-initial)*(.5-.5*Math.cos(Math.PI*f)));
      if(f<1)pending=requestAnimationFrame(tick);
    }
    pending=requestAnimationFrame(tick);
  }
  function wire(side){
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="why-wire" aria-hidden="true" fill="none">
      ${[0,1].map(i=>`<path data-edge="${i}" data-side="${side}" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`;
  }
  function tile(k){
    const bg=k?'#ffdfc0':'#d9e8fd',ink=k?'#ba4b1c':'#345f99';
    const glyph=k?`<path fill="${bg}" d="M10 10h18v5l-3 1v14l8 13q3 6-4 6H9q-7 0-4-6l8-13V16l-3-1Z"/>
       <path d="M15 19h8m-8 6h4M9 40h20" />
       <path fill="white" d="M32 10h17v5l-3 1v22l4 5q3 6-4 6H33l-7-13 9-8V16l-3-1Z"/>
       <path fill="${bg}" d="M34 46h13l-4-8V27h-5v3l-8 8Z"/><circle cx="18" cy="35" r="1"/>`:
      `<path fill="${bg}" d="M9 10h31q6 0 6 6v17q0 6-6 6H30L18 49V39H9q-5 0-5-6V16q0-6 5-6Z"/>
       <path d="M12 21h14m-14 7h21"/><path fill="white" d="M41 2q0 13 13 14-13 1-13 14-1-13-13-14Q40 15 41 2Z"/>`;
    return `<svg class="why-glyph" viewBox="0 0 56 56" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">${glyph}</svg>`;
  }
  function endpoints(out){
    const {tr,icon}=ui;
    return `<div class="why-end ${out?'why-out':'why-in'}">
      ${[0,1].map(i=>`<div class="why-endpoint">
       ${icon(out?'chart':'layers')}
       <span>${out?tr('独立评测','Evaluation'):tr('候选集','Proposals')} ${i?'B':'A'}</span>
       <b>${out?(i?'AUC':'NDCG@10'):(i?'Batch B':'Batch A')}</b>
      </div>`).join('')}
      <div class="why-shared">${icon(out?'lock':'layers')}
        <strong>${out?tr('固定协议评测','Fixed evaluation'):tr('同一批提案','Same proposals')}</strong>
        <small>${out?'HSTU · NDCG@10':'SelectInput'}</small>
      </div></div>`;
  }
  function describe(){
    const {tr,icon,steps,openStep,applyMethod}=ui;
    const method=steps[3].methods[selection];
    const desc=shared
      ?selection?tr('每个候选先按相同的小预算试跑。胜出方案再进入正式实验，短测的额外开销单独记录。','Give each candidate the same small trial budget. Advance the winner to the full experiment and track probe costs separately.')
        :tr('模型依据研究目标、历史表现和现有证据选择方案。选中的方案直接进入正式实验，省去额外的试跑。','The model weighs the goal, past results and available evidence. The selected proposal goes straight to the full experiment without extra trials.')
      :tr('两条流程使用不同的候选集和指标。把两组结果放在一起，很难判断差异有多少来自筛选策略。','With different proposals and scoring metrics, a difference in outcomes cannot be attributed to the selector alone.');
    root.dataset.active=selection;
    root.classList.toggle('why-common',shared);
    all('[data-w-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.wMode===Number(shared)));
    all('[data-w-strategy]').forEach(b=>b.setAttribute('aria-pressed',shared&&+b.dataset.wStrategy===selection));
    all('.why-endpoint').forEach(e=>e.setAttribute('aria-hidden',shared));
    all('.why-shared').forEach(e=>e.setAttribute('aria-hidden',!shared));
    q('.why-caption').innerHTML=shared?
      `<code>SelectInput</code>${icon('right')}<code class="why-key">${method.value}</code>${icon('right')}<code>Selection</code>`:
      `<code>NDCG@10</code><span>≠</span><code>AUC</code>`;
    q('.why-info').innerHTML=`<p>${desc}</p>
       <div>${shared?`<button id="why-step" class="plain">${tr('查看第 04 步','View step 04')}${icon('right')}</button>
        <button id="why-apply" class="plain">${tr('用于当前配置','Use in playground')}${icon('right')}</button>`:
        `<button id="why-unify" class="plain">${tr('统一输入和评测','Align inputs and evaluation')}${icon('compare')}</button>`}</div>`;
    if(shared){
      q('#why-step').onclick=()=>openStep(4,selection);
      q('#why-apply').onclick=()=>applyMethod(4,selection);
    }else q('#why-unify').onclick=()=>{setMode(true);q('[data-w-mode="1"]').focus({preventScroll:true})};
  }
  function setMode(on){shared=on;describe();move(on?1:0)}
  function render(ctx){
    ui=ctx;
    const {tr,icon}=ctx;
    root.innerHTML=`<div class="why-bar"><span>${icon('compare')}${tr('提案筛选示意','Selector example')}</span>
      <div role="group" aria-label="${tr('对比方式','Comparison mode')}">
       <button data-w-mode="0">${tr('各自评测','Separate')}</button>
       <button data-w-mode="1">${tr('统一评测','Shared protocol')}</button>
      </div></div>
      <div class="why-figure">
        <div class="why-tracks">
          ${endpoints(false)}${wire('in')}
          <div class="why-switch" role="group" aria-label="${tr('选择第 04 步方法','Select a method for step 04')}">
            ${[tr('模型估计','Model estimate'),tr('短测筛选','Short probes')].map((name,i)=>`
              <button data-w-strategy="${i}">${tile(i)}<span><b>${name}</b>
              <small>${i?tr('按短测表现选方案','Compare short trials'):tr('根据已有证据判断','Reason from evidence')}</small></span>
              <i>${icon('check')}</i></button>`).join('')}
          </div>
          ${wire('out')}${endpoints(true)}
        </div>
        <div class="why-caption"></div>
      </div>
      <div class="why-info" aria-live="polite"></div>`;
    all('[data-w-mode]').forEach(b=>b.onclick=()=>setMode(+b.dataset.wMode===1));
    all('[data-w-strategy]').forEach(b=>b.onclick=()=>{
      selection=+b.dataset.wStrategy;
      if(!shared)setMode(true);else describe();
    });
    cancelAnimationFrame(pending);join(Number(shared));describe();
  }
  window.RSEWhy={render};
})();
