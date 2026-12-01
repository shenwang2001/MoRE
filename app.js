"use strict";

const sel = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const setIcon = (button, name) => sel('use', button).setAttribute('href', 'assets/icons.svg#' + name);

const menu = sel('#menu');
function toggleMenu(open) {
  sel('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  setIcon(menu, open ? 'X' : 'Menu');
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') === 'false'));
all('#nav a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggleMenu(false); menu.focus(); }
});

const scenes = [
  ['cell-experts', 'Shenzhen / Cell experts', 'Shenzhen buildings colored by local cell experts on a hexagonal grid'],
  ['radio-field', 'Futian / Street-level field', 'Predicted radio field among high-rise buildings in Futian'],
  ['shenzhen-field', 'Shenzhen / City coverage', 'A colored coverage field across the Shenzhen city map']
];
all('[data-scene]').forEach(button => button.addEventListener('click', () => {
  const [file, caption, alt] = scenes[Number(button.dataset.scene)];
  const image = sel('#hero-img');
  image.src = 'assets/images/' + file + '.jpg'; image.alt = alt;
  sel('#scene-caption').textContent = caption;
  all('[data-scene]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
}));
sel('#compare-range').addEventListener('input', e => {
  sel('#comparison').style.setProperty('--pos', e.target.value + '%');
});

const video = sel('#demo'), chapters = all('[data-time]');
let pendingSeek = null;
function updateChapter() {
  const selected = chapters.findLast(b => Number(b.dataset.time) <= video.currentTime);
  chapters.forEach(b => b.setAttribute('aria-current', String(b === selected)));
}
function applySeek() {
  if (pendingSeek !== null && video.readyState >= 1) {
    video.currentTime = pendingSeek;
    pendingSeek = null;
  }
}
video.addEventListener('loadedmetadata', applySeek);
video.addEventListener('timeupdate', updateChapter);
chapters.forEach(b => b.addEventListener('click', () => {
  pendingSeek = Number(b.dataset.time);
  applySeek();
  video.play().catch(() => video.focus());
}));

const tabs = all('[role=tab]');
function showTab(tab) {
  for (const t of tabs) {
    const active = t === tab;
    t.setAttribute('aria-selected', String(active)); t.tabIndex = active ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    panel.hidden = !active;
  }
}
tabs.forEach((tab,i) => {
  tab.addEventListener('click', () => showTab(tab));
  tab.addEventListener('keydown', e => {
    const next = {ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[e.key];
    if (next === undefined) return;
    e.preventDefault(); showTab(tabs[next]); tabs[next].focus();
  });
});

const copy = sel('#copy');
let copyReset;
copy.addEventListener('click', async () => {
  const value = sel('#bib code').textContent + '\n';
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
    else {
      const range = new Range(); range.selectNodeContents(sel('#bib'));
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      if (!document.execCommand('copy')) throw new Error('copy unavailable');
      selection.removeAllRanges();
    }
    setIcon(copy, 'Check'); copy.title = 'Copied'; sel('#copy-status').textContent = 'BibTeX copied';
    clearTimeout(copyReset); copyReset = setTimeout(() => { setIcon(copy,'Copy'); copy.title = 'Copy BibTeX'; sel('#copy-status').textContent = ''; }, 2200);
  } catch {
    const r = new Range();r.selectNodeContents(sel('#bib'));const s = getSelection();s.removeAllRanges();s.addRange(r);
    sel('#copy-status').textContent = 'BibTeX selected for copying';
  }
});

const canvas = sel('#plot'), ctx = canvas.getContext('2d');
const palette = [[98,116,218],[69,155,212],[88,199,181],[204,227,108],[255,176,78]];
const stops = Array.from({length:56},(_,i)=>{
  const t = i / 55 * (palette.length-1), k = Math.min(Math.floor(t),palette.length-2);
  return 'rgb(' + palette[k].map((v,j)=>Math.round(v+(palette[k+1][j]-v)*(t-k))).join(',') + ')';
});
const color = value => stops[Math.round(Math.max(0, Math.min(55, value+110)))];
let groups, activeBand = 'all', selected = [], med;
const number = new Intl.NumberFormat('en-US');
const minus = n => String(n).replace('-', '\u2212');
function text(s, x, y, align='left', tint='#bbd3c8', size=10) {
  ctx.font=size+'px ui-monospace, Menlo, monospace';ctx.fillStyle=tint;ctx.textAlign=align;ctx.fillText(s,x,y);
}
function line(x1,y1,x2,y2,stroke='#35524b') {
  ctx.beginPath();ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
}
function drawMap(x,y,w,h) {
  const left=x+46, right=x+w-12, top=y+31, bottom=y+h-33;
  const cy=(top+bottom)/2, cx=(left+right)/2;
  const scale=Math.min((right-left)/1350,(bottom-top)/2550);
  const px=v=>cx+v*scale, py=v=>cy-v*scale;
  text('Receiver offsets (m)',x+3,y+14,'left','#e4f2e5',11);
  for(const e of [-500,0,500]){line(px(e),top,px(e),bottom);text(minus(e),px(e),bottom+14,'center');}
  for(const n of [-1000,-500,0,500,1000]){line(left,py(n),right,py(n));text(minus(n),left-5,py(n)+3,'right');}
  text('N',left-4,top+1,'right','#dbedcc');text('E',right,bottom+14,'right','#dbedcc');
  for(const r of selected){ctx.fillStyle=color(r.p);ctx.fillRect(px(r.x)-1.2,py(r.y)-1.2,2.4,2.4);}
}
function drawHistogram(x,y,w,h) {
  const left=x+32,right=x+w-8,top=y+34,bottom=y+h-33;
  const bins=Array(16).fill(0);
  for(const r of selected) bins[Math.max(0,Math.min(15,Math.floor((r.p+120)/5)))]++;
  const peak=Math.max(...bins)/selected.length, ceiling=Math.ceil(peak*20)/20;
  text('RSRP distribution',x+2,y+14,'left','#e4f2e5',11);
  for(const frac of [0,ceiling/2,ceiling]){const yy=bottom-(bottom-top)*frac/ceiling;line(left,yy,right,yy);text(Math.round(frac*100)+'%',left-4,yy+3,'right');}
  const dx=(right-left)/16;
  bins.forEach((n,i)=>{const bh=(bottom-top)*(n/selected.length)/ceiling;ctx.fillStyle=color(-117.5+i*5);ctx.fillRect(left+i*dx+1,bottom-bh,Math.max(1,dx-2),bh);});
  const mx=left+(med+120)/80*(right-left);
  ctx.setLineDash([3,3]);line(mx,top,mx,bottom,'#effce4');ctx.setLineDash([]);
  for(const tick of [-120,-80,-40]){const xx=left+(tick+120)/80*(right-left);text(minus(tick),xx,bottom+15,tick===-120?'left':tick===-40?'right':'center');}
  text('dBm',right,bottom+28,'right');
}
function draw() {
  if(!ctx||!selected.length) return;
  const {width:w,height:h}=canvas.getBoundingClientRect();
  if(w<1||h<1)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#112c2a';ctx.fillRect(0,0,w,h);
  if(w>=445){
    const cut=Math.round(w*.56);
    drawMap(0,0,cut-9,h);line(cut,26,cut,h-17,'#466058');drawHistogram(cut+13,0,w-cut-13,h);
  }else{
    const cut=Math.round(h*.59);
    drawMap(0,0,w,cut);line(0,cut+1,w,cut+1,'#466058');drawHistogram(0,cut+9,w,h-cut-9);
  }
}
function selectBand(band) {
  activeBand=band;
  all('[data-band]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.band===band)));
  if(!groups)return;
  selected=groups.get(band);
  const sorted=selected.map(r=>r.p).sort((a,b)=>a-b), mid=Math.floor(sorted.length/2);
  med=sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
  sel('#row-count').textContent=number.format(selected.length);
  sel('#median').replaceChildren(document.createTextNode(minus(med.toFixed(2))+' '),Object.assign(document.createElement('small'),{textContent:'dBm'}));
  canvas.setAttribute('aria-label','Pingshan receiver offsets and RSRP distribution for '+(band==='all'?'all bands':band)+', '+number.format(selected.length)+' measurements, median '+med.toFixed(2)+' dBm');
  draw();
}
all('[data-band]').forEach(b=>b.addEventListener('click',()=>selectBand(b.dataset.band)));
new ResizeObserver(draw).observe(canvas);

async function loadMeasurements(){
  const response=await fetch('data/measurements.csv');
  if(!response.ok)throw new Error('download unavailable');
  const lines=(await response.text()).trimEnd().split(/\r?\n/);
  const columns=lines.shift().split(','), at=name=>columns.indexOf(name);
  const [ix,iy,ip,ib]=['east_m','north_m','rsrp_dbm','band'].map(at);
  if([ix,iy,ip,ib].includes(-1))throw new Error('invalid header');
  // The published schema has only numeric values and identifier tokens.
  groups=new Map([['all',[]],['n28',[]],['n41',[]],['n78',[]]]);
  for(const line of lines){
    const f=line.split(','), row={x:Number(f[ix]),y:Number(f[iy]),p:Number(f[ip])};
    groups.get('all').push(row); groups.get(f[ib]).push(row);
  }
  selectBand(activeBand);sel('#plot-status').hidden=true;canvas.dataset.ready='true';
}
loadMeasurements().catch(()=>{sel('#plot-status').textContent='Plot unavailable. The CSV is in the dataset download.';});

const datasetDownload = sel('.data-download'), downloadCount = sel('#download-count');
async function refreshDownloadCount() {
  try {
    const response = await fetch(downloadCount.dataset.api, {
      headers: {Accept: 'application/vnd.github+json'}, credentials: 'omit',
      referrerPolicy: 'no-referrer', cache: 'no-store'
    });
    if (!response.ok) return;
    const {download_count: n, browser_download_url: url} = await response.json();
    if (url === datasetDownload.href && Number.isSafeInteger(n) && n >= 0) {
      downloadCount.textContent = number.format(n) + (n === 1 ? ' download' : ' downloads');
    }
  } catch {
    // Keep the release badge or the last count if the API is unavailable.
  }
}
refreshDownloadCount();
let downloadTimers = [];
datasetDownload.addEventListener('click', () => {
  downloadTimers.forEach(clearTimeout);
  // Read the actual total after the transfer, then again after the public cache window.
  downloadTimers = [4000, 65000].map(ms => setTimeout(refreshDownloadCount, ms));
});
