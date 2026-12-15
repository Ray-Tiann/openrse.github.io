(() => {
  let instance = 0;
  const gain = r => 1 / Math.log2(r + 1);

  function loss(en) {
    const gradient = 'rv-loss-' + (++instance);
    const legend = en ? 'Illustrative curve' : '示意曲线';
    const endpoint = en ? 'Leveling off' : '趋于平稳';
    // Deterministic synthetic series. No observed training values are used.
    const series = Array.from({length: 101}, (_, i) => {
      const jitter = Math.sin(2.21*i) + 0.72*Math.sin(4.57*i) + 0.48*Math.sin(0.83*i);
      return 100 - (14 + 81*Math.exp(-i/23) + (0.66 + 3.1*Math.exp(-i/32))*jitter);
    });
    const points = series.map((v, i) => i*5 + ',' + v.toFixed(2)).join(' ');
    const last = series[100].toFixed(2) + '%';
    const ticks = [0,25,50,75,100].map(n => `
      <line class="rv-grid" x1="0" x2="100%" y1="${n}%" y2="${n}%"/>
      <text text-anchor="end" x="-8" y="${n}%" dy="3.6">${((100-n)/100).toFixed(2)}</text>
      <line class="rv-axis" x1="${n}%" x2="${n}%" y1="100%" y2="104%"/>
      <text text-anchor="middle" x="${n}%" y="100%" dy="17">${n}</text>`).join('');
    return `<div class="rv-loss">
      <svg class="rv-plot" width="100%" height="100%" role="img" aria-label="${en
        ? 'Illustrative training loss decreases quickly, then levels off over 100 steps.'
        : '训练损失示意图，100 步内损失先快速下降，再逐渐趋于平稳。'}">
        <defs>
          <linearGradient id="${gradient}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#e57845" stop-opacity=".29"/>
            <stop offset="1" stop-color="#e57845" stop-opacity=".025"/>
          </linearGradient>
        </defs>
        ${ticks}
        <line class="rv-axis" x1="0" x2="0" y1="0" y2="100%"/>
        <line class="rv-axis" x1="0" x2="100%" y1="100%" y2="100%"/>
        <text class="rv-label" x="-9" y="-10" text-anchor="end">loss</text>
        <text class="rv-label" x="100%" dx="15" y="100%" dy="17">step</text>
        <text x="100%" dx="40" y="-9" text-anchor="end">${legend}</text>
        <svg x="0" y="0" width="100%" height="100%" viewBox="0 0 500 100" preserveAspectRatio="none">
          <g class="rv-trace">
            <polygon points="0,100 ${points} 500,100" fill="url(#${gradient})"/>
            <polyline points="${points}" fill="none" stroke="#d4592b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
          </g>
        </svg>
        <g class="rv-end">
          <line x1="100%" x2="100%" y1="56%" y2="${last}" stroke="#d4592b" stroke-dasharray="2 2"/>
          <text x="100%" y="49%" dx="12" text-anchor="end">${endpoint}</text>
          <circle cx="100%" cy="${last}" r="6.5" fill="#d4592b" opacity=".15"/>
          <circle cx="100%" cy="${last}" r="4" stroke="#fffaf5" stroke-width="1.5" fill="#d4592b"/>
        </g>
      </svg>
    </div>`;
  }

  function ranking(en, rank) {
    const selected = Math.max(1, Math.min(10, Math.trunc(Number(rank)) || 1));
    const prompt = en ? 'Pick the target item’s rank' : '点选目标商品的排名';
    const buttons = Array.from({length: 10}, (_, i) => {
      const r = i + 1;
      const h = (36 * gain(r)).toFixed(2);
      const label = en ? 'Rank ' + r : '第 ' + r + ' 名';
      return `<button class="rv-rank" type="button" data-rank="${r}" aria-label="${label}" aria-pressed="${r===selected}">
        <svg aria-hidden="true" width="100%" height="36" viewBox="0 0 24 36" preserveAspectRatio="none">
          <path d="M0 36v-${h-2}q0 -2 2 -2h20q2 0 2 2V36Z" fill="currentColor"/>
        </svg><span>${r}</span>
      </button>`;
    }).join('');
    return `<div class="rv-ranking">
      <div class="rv-prompt">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" stroke="#d4592b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="M6 6l11 4-4.8 2.2L10 17zM4 4 2 2M8 3V1M3 8H1M12.2 12.2 17 17"/>
        </svg>
        <span>${prompt}</span>
        <span class="rv-location">${en ? 'Rank ' + selected : '第 ' + selected + ' 名'}</span>
      </div>
      <div class="rv-choices" role="group" aria-label="${prompt}">${buttons}</div>
      <div class="rv-metric" aria-live="polite" aria-atomic="true">
        <span class="rv-caption"><span>${en ? 'Per-user' : '单用户'}</span> NDCG@10</span>
        <span class="rv-formula">1 / log₂(<b>${selected}</b> + 1) =</span>
        <strong class="rv-score">${gain(selected).toFixed(4)}</strong>
      </div>
    </div>`;
  }

  window.replayViz = {loss, ranking};
})();
