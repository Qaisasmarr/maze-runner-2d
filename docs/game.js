const $ = id => document.getElementById(id);
const labels = ['Collect 3 crystals to unlock the portal', 'Find 2 more crystals', 'One crystal left', 'Portal open! Reach the green gate'];
const direction = {ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,w:0,d:1,s:2,a:3};
const pad = n => String(n).padStart(2, '0');
const format = ms => pad(Math.floor(ms/60000)) + ':' + pad(Math.floor(ms/1000)%60);
let game, level=1, seed=143, phase='loading', start=0, elapsed=0;
let total=0, totalMoves=0;
let lastStep=0, from=0, facing=false, hintDirection=-1, muted=false, audio;
let held=[], repeatAt=0, swipe, visited=new Set();

function setMuted(value) {
  muted=value;
  $('sound').classList.toggle('muted',muted);
  $('sound').setAttribute('aria-label',muted?'Enable sounds':'Mute sounds');
}

try {
  setMuted(localStorage.getItem('maze-runner.muted')==='true');
} catch {
  setMuted(false);
}

function chime(note, duration=.08) {
  if (muted || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const voice=audio.createOscillator(), volume=audio.createGain(), t=audio.currentTime;
    voice.type='triangle';
    voice.frequency.setValueAtTime(note,t);
    voice.frequency.exponentialRampToValueAtTime(note*1.3,t+duration);
    volume.gain.setValueAtTime(.085,t);
    volume.gain.exponentialRampToValueAtTime(.001,t+duration);
    voice.connect(volume).connect(audio.destination);
    voice.start();voice.stop(t+duration);
  } catch { setMuted(true); }
}

function updateStatus() {
  const count=game.crystals();
  $('objective').textContent=labels[count];
  $('gems').setAttribute('aria-label',count+' of 3');
  [...$('gems').children].forEach((el,i)=>el.classList.toggle('full',i<count));
}

function release() { held=[]; swipe=null; }
function loadLevel() {
  release();
  game.beginLevel(seed,level);
  from=game.position();
  facing=false;
  hintDirection=-1;
  phase='ready';elapsed=lastStep=0;
  visited.clear();
  $('overlay').hidden=true;
  $('level').firstChild.textContent=pad(level);
  $('clock').textContent='00:00';
  buildMap(game,seed);
  updateStatus();
}

function showPanel(title,info,action) {
  release();
  $('heading').textContent=title;
  $('summary').textContent=info;
  $('continue').textContent=action;
  $('overlay').hidden=false;
  $('continue').focus({preventScroll:true});
}

function stats(time, moves) {
  return format(time)+'  ·  '+moves+(moves===1?' move':' moves');
}

function pause() {
  if (phase==='paused') {
    phase=game.moveCount()?'running':'ready';
    start=performance.now()-elapsed;
    $('overlay').hidden=true;
  } else if (phase==='running'||phase==='ready') {
    if (phase==='running') elapsed=performance.now()-start;
    phase='paused';
    $('clock').textContent=format(elapsed);
    showPanel('Paused','Level '+level+' / 5\n'+stats(elapsed,game.moveCount()),'Resume');
  }
}

function next() {
  if (phase==='paused') return pause();
  if (phase!=='won') return;
  if (level===5) {
    seed=Math.floor(Math.random()*2147483646)+1;
    level=1;
    total=0;
    totalMoves=0;
  } else {
    ++level;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  }
  loadLevel();
}

function complete(now) {
  phase='won';
  elapsed=now-start;
  total+=elapsed;
  totalMoves+=game.moveCount();
  $('clock').textContent=format(elapsed);
  chime(920,.32);
  let line=stats(elapsed,game.moveCount());
  if (level===5) {
    let best=total;
    try {
      best=Math.min(total, Number(localStorage.getItem('maze-runner.best'))||Infinity);
      localStorage.setItem('maze-runner.best',String(best));
      line+='\nBest run '+format(best);
    } catch { /* Storage is optional. */ }
    showPanel('You escaped!','Total '+stats(total,totalMoves)+'\nLevel 5 '+line,'New run');
  } else showPanel('Level clear!',line,'Next level');
}

function step(d) {
  if (phase!=='running'&&phase!=='ready') return;
  const origin=game.position(), before=game.crystals();
  if (!game.walk(d)) return;
  const now=performance.now();
  if (phase==='ready') { phase='running'; start=now; }
  lastStep=now; from=origin;
  if (d===1||d===3) facing=d===1;
  visited.add(origin);
  hintDirection=-1;
  if (game.crystals()!==before) {
    buildMap(game,seed);updateStatus();chime(580+game.crystals()*100,.22);
  } else if (game.tile(game.position())===3 && !game.finished()) {
    $('objective').textContent='Portal locked · '+labels[game.crystals()];
    chime(100);
  } else {
    $('objective').textContent=labels[game.crystals()];
    chime(115,.04);
  }
  if (game.finished()) complete(now);
}

function press(d) {
  if (phase!=='ready'&&phase!=='running') return;
  held=held.filter(v=>v!==d);
  held.push(d);step(d);repeatAt=performance.now()+190;
}
function releaseKey(d) { held=held.filter(v=>v!==d); }
function frame(now) {
  if (phase==='running'||phase==='ready') {
    if (held.length&&now>=repeatAt) {
      step(held[held.length-1]);repeatAt=now+110;
    }
    if(phase==='running') $('clock').textContent=format(Math.max(0,now-start));
  }
  const p=game.position(), progress=phase==='running'?Math.max(0,Math.min(1,(now-lastStep)/90)):1;
  const x=tileX(from)+(tileX(p)-tileX(from))*progress;
  const y=tileY(from)+(tileY(p)-tileY(from))*progress;
  drawBoard(game,now,x,y,facing,progress<.85,visited,hintDirection);
  requestAnimationFrame(frame);
}

$('pause').onclick=pause;
$('continue').onclick=next;
$('reset').onclick=()=>{
  if (!game || phase==='won') return;
  loadLevel();
};
$('hint').onclick=()=>{
  if (phase!=='ready' && phase!=='running') return;
  if (hintDirection===-1) hintDirection=game.hint();
  chime(410);
};
$('sound').onclick=()=>{
  setMuted(!muted);
  try {
    localStorage.setItem('maze-runner.muted',String(muted));
  } catch { /* Keep the setting for this session if storage is blocked. */ }
  if(!muted) chime(540);
};
const actions={p:'pause',Escape:'pause',r:'reset',h:'hint',m:'sound'};
const normalize=key=>key.length===1?key.toLowerCase():key;
addEventListener('keydown',event=>{
  if (event.ctrlKey||event.altKey||event.metaKey) return;
  const key=normalize(event.key);
  if (Object.hasOwn(direction,key)) {
    event.preventDefault();
    if(!event.repeat) press(direction[key]);
  } else if (!event.repeat && Object.hasOwn(actions,key)) {
    event.preventDefault();$(actions[key]).click();
  }
});
addEventListener('keyup',e=>releaseKey(direction[normalize(e.key)]));
addEventListener('blur',()=>{release();if(phase==='running')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='running')pause();});
for (const el of document.querySelectorAll('[data-dir]')) {
  const d=Number(el.dataset.dir);
  el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);press(d);};
  el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>releaseKey(d);
  el.onclick=e=>{if(e.detail===0)step(d);};
}
boardCanvas.onpointerdown=e=>{
  swipe=[e.clientX,e.clientY];boardCanvas.setPointerCapture(e.pointerId);
};
boardCanvas.onpointermove=e=>{
  if(!swipe) return;
  const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];
  if(Math.max(Math.abs(dx),Math.abs(dy))<Math.max(14,boardCanvas.clientWidth/25))return;
  step(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));
  swipe=[e.clientX,e.clientY];
};
boardCanvas.onpointerup=boardCanvas.onpointercancel=()=>{swipe=null;};

async function boot() {
  const response=await fetch('./game.wasm');
  if (!response.ok) throw Error('Game download failed');
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
  game=instance.exports;
  loadLevel();requestAnimationFrame(frame);
}
boot().catch(error=>{
  $('objective').textContent='Could not load the game. Refresh to retry.';
  console.error(error);
});
