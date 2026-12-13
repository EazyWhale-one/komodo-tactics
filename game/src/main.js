// Bootstrap + input (mouse/touch/keyboard) + AI turn sequencing + shot modes.
import { newGame, unitAt, doMove, doAttack, doSpecial, doWait, endTurn, aiTurn, targets, autoPlayerTurn } from './world.js';
import { draw, CELL, OX, OY } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas=document.getElementById('game'), ctx=canvas.getContext('2d');
let g=newGame(7), ui={screen:'title',selected:null,hover:null,paused:false,buttons:[],specialArm:false};
const params=new URLSearchParams(location.search), shot=params.get('shot');
function fit(){ const s=Math.min(innerWidth/1280,innerHeight/720);
  canvas.style.width=(1280*s)+'px'; canvas.style.height=(720*s)+'px'; }
addEventListener('resize',fit); fit();

function restart(){ g=newGame((Math.random()*9999)|0); ui.selected=null; ui.screen='play'; ui.paused=false; }
function afterAction(){
  if(g.over){ ui.screen='over'; g.over==='P'?sfx.win():sfx.lose(); return; }
  const mine=g.units.filter(u=>u.alive&&u.side==='P');
  if(ui.selected&&(!ui.selected.alive||ui.selected.acted))
    ui.selected=mine.find(u=>!u.acted)||null;
  if(g.turn==='P'&&mine.every(u=>u.acted)) finishTurn();
}
function finishTurn(){
  if(g.over||g.turn!=='P')return;
  endTurn(g); sfx.turn(); ui.selected=null;
  if(g.over){afterAction();return;}
  setTimeout(()=>{ aiTurn(g); sfx.attack(); ui.selected=g.units.find(u=>u.alive&&u.side==='P'&&!u.acted)||null; afterAction(); },650);
}
function handleCell(x,y){
  if(ui.screen!=='play'||g.turn!=='P'||g.over||ui.paused)return;
  const clicked=unitAt(g,x,y), sel=ui.selected;
  if(ui.specialArm&&sel){
    if(clicked&&clicked.side==='E'&&doSpecial(g,sel,clicked)){sfx.special();ui.specialArm=false;afterAction();return;}
    ui.specialArm=false;
  }
  if(sel&&clicked&&clicked.side==='E'&&targets(g,sel).includes(clicked)){
    doAttack(g,sel,clicked); sfx.attack();
    if(!clicked.alive)sfx.ko(); afterAction(); return;
  }
  if(clicked&&clicked.side==='P'&&!clicked.acted){ ui.selected=clicked; sfx.select(); return; }
  if(sel&&!sel.moved&&!sel.acted&&doMove(g,sel,x,y)){ sfx.move(); afterAction(); return; }
  if(clicked&&clicked.side==='P'){ ui.selected=clicked; sfx.select(); }
}
function handleButton(id){
  sfx.click();
  if(id==='restart'){restart();return;}
  if(ui.screen!=='play')return;
  const sel=ui.selected;
  if(id==='end')finishTurn();
  else if(id==='wait'&&sel){doWait(g,sel);afterAction();}
  else if(id==='special'&&sel&&sel.cd===0&&!sel.acted){
    // self/area specials fire immediately; targeted ones arm targeting mode
    if(['shaman','scout','brute','bird','horn','bat'].includes(sel.cls)){
      if(doSpecial(g,sel)){ sel.cls==='shaman'?sfx.heal():sfx.special(); afterAction(); }
    } else { ui.specialArm=true; g.log.push('🎯 Klik musuh untuk special!'); }
  }
}
function toGame(e){ const r=canvas.getBoundingClientRect();
  const px=(e.clientX-r.left)*1280/r.width, py=(e.clientY-r.top)*720/r.height;
  return {px,py,x:Math.floor((px-OX)/CELL),y:Math.floor((py-OY)/CELL)}; }
canvas.addEventListener('pointermove',e=>{const p=toGame(e);ui.hover={x:p.x,y:p.y};});
canvas.addEventListener('pointerdown',e=>{
  const p=toGame(e);
  if(ui.paused){ui.paused=false;return;}
  if(ui.screen==='title'){ui.screen='play';ui.selected=g.units[0];sfx.turn();return;}
  if(g.over){restart();return;}
  const b=ui.buttons.find(b=>p.px>=b.x&&p.px<=b.x+b.w&&p.py>=b.y&&p.py<=b.y+b.h);
  if(b){handleButton(b.id);return;}
  if(p.x>=0&&p.x<10&&p.y>=0&&p.y<7)handleCell(p.x,p.y);
});
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(k==='p')ui.paused=!ui.paused;
  else if(k==='m')setMuted(!isMuted());
  else if(k==='r')restart();
  else if(k===' '||k==='enter'){e.preventDefault();if(ui.screen==='title'){ui.screen='play';ui.selected=g.units[0];}else finishTurn();}
  else if(k==='tab'){e.preventDefault();
    const mine=g.units.filter(u=>u.alive&&u.side==='P'&&!u.acted);
    if(mine.length){const i=mine.indexOf(ui.selected);ui.selected=mine[(i+1)%mine.length];sfx.select();}}
});
// Screenshot staging: deterministic lively scenes for shots.json
if(shot){
  ui.screen = shot==='start' ? 'title' : 'play';
  if(shot==='play'||shot==='battle'||shot==='end'){
    for(let i=0;i<(shot==='end'?40:3)&&!g.over;i++){autoPlayerTurn(g);if(!g.over)aiTurn(g);}
    ui.selected=g.units.find(u=>u.alive&&u.side==='P')||null;
    if(shot==='end'&&!g.over){ // force a decisive end scene if sim ran long
      for(const u of g.units.filter(u=>u.side==='E')){u.alive=false;u.hp=0;}
      g.over='P'; g.kills.P=5;
    }
  }
}
let last=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  for(const f of g.fx)f.t+=dt; g.fx=g.fx.filter(f=>f.t<1.1);
  for(const u of g.units){ if(u.flash>0)u.flash=Math.max(0,u.flash-dt*3);
    if(u.lunge>0)u.lunge=Math.max(0,u.lunge-dt*4); }
  draw(ctx,g,ui,now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
