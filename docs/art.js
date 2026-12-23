// Sixteen art pixels per tile. The map gets cached until a shortcut opens.
const tileSize=16;
const boardCanvas=document.querySelector('#board');
const ctx=boardCanvas.getContext('2d');
const terrain=document.createElement('canvas');
terrain.width=boardCanvas.width;
terrain.height=boardCanvas.height;
const pen=terrain.getContext('2d');
const paint=(c,x,y,w,h,color)=>{
  c.fillStyle=color;
  c.fillRect(Math.round(x),Math.round(y),w,h);
};
const dot=(x,y,w,h,color)=>paint(ctx,x,y,w,h,color);
const brick=(x,y,w,h,color)=>paint(pen,x,y,w,h,color);
const tileX=p=>p%25*tileSize;
const tileY=p=>Math.floor(p/25)*tileSize;
let lanterns=[];

function buildMap(game,seed) {
  lanterns=[];
  const wall=(x,y)=>x>=0&&x<25&&y>=0&&y<15&&!game.tile(y*25+x);
  const colors=['#514c82','#59558c','#554e83','#504878','#575181'];
  brick(0,0,400,240,'#18172e');
  for(let y=0;y<15;y++) for(let x=0;x<25;x++) {
    let a=x*16,b=y*16;
    const rand=randomStream(seed*371+(y*25+x)*345877);
    const chance=()=>rand()>.5;
    if(!wall(x,y)) {
      brick(a,b,16,16,chance()?'#24213e':'#25213c');
      if(wall(x,y-1)) brick(a,b,16,5,'#191831');
      if(wall(x-1,y)) brick(a,b,2,16,'#191831');
      for(let j=0;j<6;j++) {
        brick(a+rand()*13,b+3+rand()*11,chance()?2:1,1,chance()?'#31294a':'#1e1b34');
      }
      if(rand()<.18) {
        brick(a+4,b+9,7,2,'#312c4d');brick(a+6,b+8,4,1,'#3c345a');
        brick(a+10,b+12,3,1,'#383251');
      }
      continue;
    }
    const top=!wall(x,y-1),bottom=!wall(x,y+1),left=!wall(x-1,y),right=!wall(x+1,y);
    const height=bottom?11:16;
    brick(a,b,16,16,'#14132b');
    if(bottom) {
      brick(a+1,b+11,14,4,'#352f5a');
      brick(a+2,b+11,12,1,'#40376a');
      brick(a+8,b+12,1,3,'#262044');
      brick(a+2,b+14,4,1,'#29274e');
    }
    brick(a,b,16,height,'#37325c');
    brick(a+1,b+1,15-(right?1:0),height-1,colors[Math.floor(rand()*colors.length)]);
    brick(a+1,b,14,1,top?'#a490cd':'#766aa4');
    brick(a,b+1,1,height-2,left?'#8679b2':'#443b6b');
    brick(a+15,b+1,1,height-1,right?'#312852':'#443c6b');
    if(bottom)brick(a+1,b+10,14,1,'#423760');
    for(let j=0;j<6;j++) brick(a+2+rand()*10,b+2+rand()*(height-5),1+Math.floor(rand()*3),1,chance()?'#665d95':'#484274');
    if(rand()<.22){
      const offset=Math.floor(rand()*9)+3;
      for(let i=0;i<4;i++)brick(a+offset+(i>>1),b+i,1,1,'#39315f');
    }
    if((top||bottom||left||right)&&rand()<.28) {
      let u=a+2+Math.floor(rand()*7);
      for(let i=0;i<11;i++) {
        let px=u+Math.floor(rand()*6),py=b+Math.floor(rand()*5);
        brick(px,py+1,3,2,'#244457');
        brick(px,py,2,2,chance()?'#46897e':'#376373');
        if(chance())brick(px,py,2,1,'#71b99a');
      }
      for(let i=0;i<2;i++){
        let px=u+Math.floor(rand()*6);
        for(let j=4;j<6+rand()*7;j+=2) {
          brick(px,b+j,1,3,'#263e54');brick(px-1+(j%4?0:1),b+j,2,1,'#41867c');
        }
      }
    }
    if(bottom && x>0 && x<24 && y>0 && y<13 && game.tile((y+1)*25+x)===1
       && rand()<.18 && lanterns.every(([u,v])=>Math.hypot(u-a-8,v-b-10)>67))
      lanterns.push([a+8,b+10]);
  }
}
function glow(x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  dot(x-r,y-r,2*r,2*r,g);
}
const fox=[
 '..b.......b....',
 '..bo.....ob....',
 '..bfo...ofb....',
 '..bffoooffb....',
 '.booooooooob...',
 '.bofooooofob...',
 '.booboooboob...',
 '.bwwbwwwbwwb..w',
 '..bwwwbwwwb..ww',
 '...bwwwwwb..wof',
 '..bcccccctbbfof',
 '..botwwtoobfoob',
 '..bofwwfoobobb.',
 '...bb..bbbbb...',
];
function sprite(lines,colors,x,y,mirror=false) {
  lines.forEach((line,j)=>{
    for(let i=0;i<line.length;i++){
      let key=line[i];if(colors[key])dot(x+(mirror?line.length-1-i:i),y+j,1,1,colors[key]);
    }
  });
}
function runner(x,y,left,walking) {
  glow(x+7,y+7,16,'#ff862e46');
  dot(x+2,y+13,12,2,'#100f26');
  sprite(fox,{b:'#21132c',o:'#ff722e',f:'#ffac42',w:'#fff2ca',c:'#50f3d8',t:'#21bdb7'},x,y+(walking?0:1),left);
}
function crystal(a,b,t) {
  const y=b+Math.round(Math.sin(t/310+a)*1.25);
  glow(a+8,y+7,18,'#ffc24762');
  dot(a+4,b+14,8,1,'#13112c');
  sprite(['....w....','...wwy...','..wwyya..','.wwyyyya.','wwyyyyyaa','.yyyaaar.','..yaaar..','...aar...','....r....'],
    {w:'#fffbd2',y:'#ffdf4e',a:'#ffa128',r:'#ef5a28'},a+4,y+3);
  const dx=(Math.floor(t/460+a)%2?2:13);
  dot(a+dx,y+2,1,1,'#ffeaae');
}
function gate(a,b,open,t) {
  glow(a+8,b+8,open?26:16,open?'#33fdd883':'#b787ff66');
  const rim=open?'#71ffdc':'#c197ff';
  dot(a+1,b+4,14,12,'#180e34');dot(a+4,b+1,8,3,'#180e34');
  for(let i=0;i<5;i++){
    const d=Math.max(0,3-i);
    dot(a+2+d,b+1+i,12-d*2,1,rim);
  }
  dot(a+2,b+5,12,10,rim);
  dot(a+4,b+5,8,10,open?'#118290':'#44286d');dot(a+5,b+3,6,3,open?'#118290':'#44286d');
  if(!open) {
    dot(a+6,b+7,4,4,'#ffedc0');dot(a+7,b+8,2,2,'#44286d');dot(a+5,b+10,6,4,'#ffca68');dot(a+7,b+11,2,2,'#754064');
  } else {
    for(let i=0;i<8;i++)dot(a+4+i,b+4+Math.floor(t/60+i*7)%10,1,2,'#a5fff1');
  }
}
function drawBoard(game,t,heroX,heroY,facing,walking,trail,guide) {
  ctx.drawImage(terrain,0,0);
  for(const p of trail)dot(tileX(p)+7,tileY(p)+8,2,2,'#665781');
  for(const [x,y] of lanterns) {
    dot(x-1,y,3,5,'#261830');dot(x-2,y,5,2,'#aa6139');
    glow(x,y,19,'#ff802c85');
    dot(x-1,y-4,3,4,'#ff792b');dot(x,y-5-Math.floor(t/150+x)%2,1,5,'#ffb644');dot(x-1,y-2,2,2,'#fff3a6');
  }
  for(let p=0;p<375;p++) {
    if(game.tile(p)===2)crystal(tileX(p),tileY(p),t);
    if(game.tile(p)===3)gate(tileX(p),tileY(p),game.crystals()===3,t);
  }
  if(guide>=0) {
    const p=game.position()+[-25,1,25,-1][guide];
    ctx.save();ctx.translate(tileX(p)+8,tileY(p)+8);ctx.rotate(guide*Math.PI/2);
    for(let i=0;i<4;i++)dot(-i,i-4,2*i+1,2,'#7cffe6');
    dot(-1,0,3,4,'#7cffe6');ctx.restore();
  }
  runner(Math.round(heroX),Math.round(heroY),facing,walking);
}
