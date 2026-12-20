(() => {
  'use strict';
  const content = document.querySelector('#content');
  if (!content) return;
  const root = document.documentElement;
  const demo = document.querySelector('.ed-sample');
  const demoCopy = demo?.querySelector('.ed-sample-copy');
  const demoPhrase = demo?.querySelector('#study-underline-demo');
  const demoToggle = demo?.querySelector('#study-mark-toggle');
  const selector = '.prompt .copy, .prompt td, .prompt th, details .restored .copy, details .restored td, details .restored th, #quiz .copy, #quiz legend, #quiz .quizrow span';
  const bar = document.createElement('div');
  bar.className = 'task-note-bar';
  bar.hidden = true;
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Пометки в задании');
  const add = document.createElement('button');
  const remove = document.createElement('button');
  add.type = remove.type = 'button';
  add.textContent = 'Подчеркнуть';
  remove.textContent = 'Убрать подчёркивание';
  bar.append(add, remove);
  document.body.append(bar);
  const status = document.createElement('span');
  status.className = 'task-note-status';
  status.setAttribute('role', 'status');
  document.body.append(status);
  let task = null, blocks = [], key = '', marks = [], picked = [];
  function hide() { bar.hidden = true; picked = []; }
  function merge(ranges) {
    const result = [];
    for (const [a,b] of ranges.slice().sort((x,y) => x[0] - y[0])) {
      const last = result[result.length - 1];
      if (last && last[1] >= a) last[1] = Math.max(last[1],b);
      else result.push([a,b]);
    }
    return result;
  }
  function paint(block, ranges) {
    if (!block) return;
    for (const mark of block.querySelectorAll('.task-underline')) mark.replaceWith(...mark.childNodes);
    block.normalize();
    if (!ranges.length) return;
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n, pos = 0;
    while ((n = walker.nextNode())) { nodes.push([n,pos]); pos += n.length; }
    for (const [node,base] of nodes) {
      const end = base + node.length;
      for (const [start,stop] of ranges.slice().reverse()) {
        const a = Math.max(start,base) - base, b = Math.min(stop,end) - base;
        if (b <= a || b > node.length) continue;
        if (b < node.length) node.splitText(b);
        const part = a ? node.splitText(a) : node;
        const span = document.createElement('span');
        span.className = 'task-underline';
        part.before(span);
        span.append(part);
      }
    }
  }
  function setup() {
    const card = demoCopy && root.classList.contains('olive-landing') ? demo : content.querySelector('article.task');
    if (card === task) return;
    task = card;
    hide();
    const id = task?.querySelector('a.report[title]')?.title.match(/[a-f0-9]{16}$/i)?.[0];
    const isDemo = task === demo && !!demoCopy;
    key = isDemo ? 'obshaga2.underline.' + location.pathname + '.home-demo-v1' : id ? 'obshaga2.underline.' + location.pathname + '.' + id : '';
    blocks = isDemo ? [demoCopy] : key ? [...task.querySelectorAll(selector)].filter(el => !el.closest('.answer')) : [];
    let stored;
    try { stored = key ? JSON.parse(localStorage.getItem(key) || '[]') : []; } catch { stored = []; }
    const byBlock = Array.isArray(stored) ? stored : [];
    marks = blocks.map((block,i) => {
      const text = block.textContent;
      const old = Array.isArray(byBlock[i]) ? byBlock[i] : [];
      return merge(old.filter(x => Array.isArray(x) && Number.isInteger(x[0]) && Number.isInteger(x[1]) && x[0] >= 0 && x[0] < x[1] && x[1] <= text.length && text.slice(x[0],x[1]) === x[2]));
    });
    blocks.forEach((block,i) => { if (marks[i].length || (isDemo && block.querySelector('.task-underline'))) paint(block,marks[i]); });
    updateDemoToggle();
  }
  function offset(block, node, i) {
    const pre = document.createRange();
    pre.selectNodeContents(block);
    pre.setEnd(node,i);
    return pre.toString().length;
  }
  function demoRange() {
    if (task !== demo || !demoCopy || !demoPhrase) return null;
    const start = offset(demoCopy,demoPhrase,0);
    return [0,start,start + demoPhrase.textContent.length];
  }
  function updateDemoToggle() {
    const range = demoRange();
    if (!demoToggle || !range) return;
    const [i,a,b] = range;
    const marked = marks[i].some(([s,e]) => s <= a && e >= b);
    demoToggle.setAttribute('aria-pressed',String(marked));
    const label = demoToggle.querySelector('[data-demo-toggle-label]');
    if (label) label.textContent = marked ? 'Убрать подчёркивание «на 15%»' : 'Подчеркнуть «на 15%»';
  }
  function show() {
    const selection = getSelection();
    if (!task || !selection || !selection.rangeCount || selection.isCollapsed) {
      if (!bar.contains(document.activeElement)) hide();
      return;
    }
    const r = selection.getRangeAt(0);
    if (!blocks.some(b => b.contains(r.startContainer)) || !blocks.some(b => b.contains(r.endContainer))) return hide();
    picked = [];
    blocks.forEach((block,i) => {
      if (!r.intersectsNode(block) || !block.getClientRects().length) return;
      const a = block.contains(r.startContainer) ? offset(block,r.startContainer,r.startOffset) : 0;
      const b = block.contains(r.endContainer) ? offset(block,r.endContainer,r.endOffset) : block.textContent.length;
      if (b > a && block.textContent.slice(a,b).trim()) picked.push([i,a,b]);
    });
    if (!picked.length) return hide();
    add.hidden = picked.every(([i,a,b]) => marks[i].some(([s,e]) => s <= a && e >= b));
    remove.hidden = !picked.some(([i,a,b]) => marks[i].some(([s,e]) => s < b && e > a));
    bar.hidden = false;
    place(r);
  }
  function place(range) {
    const vv = window.visualViewport;
    const left = vv?.offsetLeft || 0, top = vv?.offsetTop || 0;
    const right = left + (vv?.width || document.documentElement.clientWidth);
    const bottom = top + (vv?.height || innerHeight);
    const rects = Array.from(range.getClientRects()).filter(p => p.width > 0 && p.bottom > top && p.top < bottom && p.right > left && p.left < right);
    if (!rects.length) return hide();
    const first = rects[0], last = rects[rects.length - 1];
    const spacing = 8, h = bar.offsetHeight, w = bar.offsetWidth;
    const above = first.top - h - spacing, below = last.bottom + spacing;
    const preferBelow = matchMedia('(pointer:coarse)').matches;
    const canAbove = above >= top + spacing;
    const canBelow = below + h <= bottom - spacing;
    let y, ref;
    if (canAbove && (!preferBelow || !canBelow)) { y = above; ref = first; }
    else if (canBelow) { y = below; ref = last; }
    else { y = Math.max(top + spacing, Math.min(above, bottom - h - spacing)); ref = first; }
    const focusX = (Math.max(left,ref.left) + Math.min(right,ref.right)) / 2;
    const x = Math.max(left + spacing, Math.min(focusX - w / 2, right - w - spacing));
    bar.style.left = Math.round(x) + 'px';
    bar.style.top = Math.round(y) + 'px';
  }
  function apply(erase) {
    if (bar.hidden || !task?.isConnected || !key || !picked.length) return;
    applyRanges(erase,picked.slice());
  }
  function applyRanges(erase,updates) {
    getSelection()?.removeAllRanges();
    hide();
    for (const [i,a,b] of updates) {
      marks[i] = erase ? marks[i].flatMap(([s,e]) => {
        if (e <= a || s >= b) return [[s,e]];
        const ranges = [];
        if (s < a) ranges.push([s,a]);
        if (e > b) ranges.push([b,e]);
        return ranges;
      }) : merge([...marks[i],[a,b]]);
      paint(blocks[i],marks[i]);
    }
    updateDemoToggle();
    try {
      if (!marks.some(r => r.length)) localStorage.removeItem(key);
      else localStorage.setItem(key,JSON.stringify(marks.map((ranges,i) => ranges.map(([a,b]) => [a,b,blocks[i].textContent.slice(a,b)]))));
      status.textContent = erase ? 'Подчёркивание убрано' : 'Подчёркивание сохранено';
    } catch { status.textContent = 'Браузер не смог сохранить пометку'; }
  }
  demoToggle?.addEventListener('click', () => {
    setup();
    const range = demoRange();
    if (range) applyRanges(demoToggle.getAttribute('aria-pressed') === 'true',[range]);
  });
  bar.addEventListener('pointerdown', e => e.preventDefault());
  add.addEventListener('click', () => apply(false));
  remove.addEventListener('click', () => apply(true));
  document.addEventListener('selectionchange',show);
  let placementFrame = 0;
  function updatePosition() {
    if (bar.hidden || placementFrame) return;
    placementFrame = requestAnimationFrame(() => { placementFrame = 0; show(); });
  }
  window.addEventListener('scroll', updatePosition, {capture:true, passive:true});
  window.addEventListener('resize', updatePosition, {passive:true});
  window.visualViewport?.addEventListener('resize', updatePosition, {passive:true});
  window.visualViewport?.addEventListener('scroll', updatePosition, {passive:true});
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !bar.hidden) hide(); });
  const context = new MutationObserver(setup);
  context.observe(content,{childList:true});
  if (demoCopy) context.observe(root,{attributes:true,attributeFilter:['class']});
  setup();
})();
