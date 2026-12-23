// Paint the distant landscape only on resize. Each layer uses the same seed.
function randomStream(seed) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
}

function landscape() {
  const canvas = document.querySelector('#sky');
  const w = canvas.width = Math.ceil(innerWidth / 3);
  const h = canvas.height = Math.ceil(innerHeight / 3);
  const c = canvas.getContext('2d'), rand = randomStream(175);
  function rect(x,y,width,height,color) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(width),Math.ceil(height));
  }
  const sky = c.createLinearGradient(0,0,0,h);
  ['#151131','#34235f','#68418c','#b363a6','#f69593','#ffbf8b','#764579','#231835'].forEach(
    (col,i)=>sky.addColorStop(i/7,col));
  rect(0,0,w,h,sky);
  for(let i=0;i<w*h/620;i++) {
    const x=rand()*w, y=rand()*h*.48;
    rect(x,y,1,1,rand()>.4?'#fff4d9':'#b399db');
    if(rand()<.09) {
      rect(x-1,y,3,1,'#ffd9af');
      rect(x,y-1,1,3,'#fff4d1');
    }
  }
  const moonX=w*.865, moonY=h*(w<h ? .095 : .21), radius=Math.min(w*.057,h*.084);
  const halo=c.createRadialGradient(moonX,moonY,0,moonX,moonY,radius*2.5);
  halo.addColorStop(0,'#ffb87891');halo.addColorStop(1,'#ff7b8b00');
  rect(0,0,w,h,halo);
  for(let y=-Math.floor(radius); y<=radius; y++) {
    const span=Math.round(Math.sqrt(radius*radius-y*y));
    rect(moonX-span,moonY+y,span*2,1,y<radius*.22?'#fff6ce':y<radius*.65?'#ffe2aa':'#ffc894');
  }
  for(let i=0;i<40;i++) {
    let x=rand()*w,y=h*(.19+rand()*.44),width=5+rand()*w*.12;
    const color=y<h*.39?'#e595cf60':'#ffb0b991';
    for(let j=0;j<7;j++) rect(x+rand()*width*.6,y-rand()*4,width*rand(),1+rand()*2,color);
    rect(x-5,y+2,width*.85,1,'#ffc1aa75');
  }
  function pine(x,base,size,color) {
    const top=base-size;
    rect(x,top,Math.max(1,size/30),size,color);
    for(let i=1;i<size*.91;i++) {
      const span=(.3+(i%Math.max(3,Math.floor(size/6)))/(size/6))*.16*i;
      const left=span*(.65+rand()*.6),right=span*(.65+rand()*.6);
      rect(x-left,top+i,left+right+1,1,color);
    }
  }
  function ridge(offset,depth,color,treeHeight,frequency) {
    let noise=0;
    for(let x=0;x<w;x++) {
      noise=.91*noise+(rand()-.5)*2.7;
      const y=h*offset+noise+depth*(Math.cos(frequency*x/w+1.1)+.4*Math.sin(x*.13)+.13*Math.cos(x*.4));
      rect(x,y,1,h,color);
      if(treeHeight && rand()<.34) pine(x,y+2,treeHeight*(.27+rand()*.8),color);
    }
  }
  ridge(.55,h*.058,'#a95c90',0,19);
  ridge(.62,h*.055,'#794779',6,24);
  // Broken watchtower on the western cliff.
  const x=Math.floor(w*.086), y=Math.floor(h*.44);
  function tower(x,y,width) {
    rect(x,y,width,h*.25,'#503264');
    rect(x-1,y,width+2,2,'#3f2b5a');
    for(let j=0;j<width+2;j+=3)rect(x-1+j,y-2,2,2,'#503264');
    for(let j=2;j<width-1;j+=4)rect(x+j,y+5,1,3,'#ffc99b');
  }
  tower(x-13,y+13,11);tower(x-4,y,12);tower(x+6,y+9,9);
  rect(x+1,y-13,1,14,'#482454');
  rect(x+2,y-13,7,4,'#ff796c');rect(x+8,y-12,4,3,'#f48a77');
  ridge(.694,h*.042,'#4e3167',16,20);
  ridge(.79,h*.055,'#33254e',27,12);
  ridge(.94,h*.032,'#1c1936',45,19);
  for(let i=0;i<16;i++) {
    const edge=rand()*.128, size=h*(.25+rand()*.4-edge*1.2);
    pine((i%2?edge:1-edge)*w,h+10,size,'#121127');
  }
}
landscape();
addEventListener('resize',landscape);

// Chunky hand-lettered title with an amber bevel.
function drawTitle() {
  const glyphs={
    M:[99,119,127,127,107,99,99], A:[62,119,99,127,127,99,99],
    Z:[127,127,14,28,56,127,127], E:[127,127,96,126,96,127,127],
    R:[126,127,99,126,124,110,103], U:[99,99,99,99,99,127,62],
    N:[99,115,123,127,111,103,99]
  };
  const c=document.querySelector('#title').getContext('2d');
  const dots=[];
  let col=3;
  for(const letter of 'MAZE RUNNER') {
    if(letter===' ') {col+=5;continue;}
    glyphs[letter].forEach((row,y)=>{
      for(let x=0;x<7;x++) if(row & (64>>x)) dots.push([col+x,2+y]);
    });
    col+=8;
  }
  for(const [dy,border,color] of [[2,1,'#130f27'],[0,1,'#130f27'],[2,0,'#7d3640'],[1,0,'#d76a39'],[0,0,null]]) {
    for(const [x,y] of dots) {
      c.fillStyle=color || ['#fffad6','#fff3bc','#ffe8a5','#ffdd8f','#ffca72','#ffb554','#ffa148'][y-2];
      c.fillRect(x-border,y+dy-border,1+2*border,1+2*border);
    }
  }
}
drawTitle();
