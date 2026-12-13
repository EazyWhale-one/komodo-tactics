// Canvas rendering: board, terrain, units, highlights, HUD panel.
import { W,H,CLASSES,TNAME,terr,moveRange,targets } from './world.js';
export const CELL=84, OX=36, OY=104;
export const cellXY=(x,y)=>[OX+x*CELL, OY+y*CELL];
const TCOL=['#2e7d4f','#1d5c38','#8a6d3b','#1f6f8b','#5b5b6b','#b8860b'];
const TICON=['','🌳','⛰️','🌊','🪨','🛕'];
export function draw(ctx,g,ui,time){
  const grd=ctx.createLinearGradient(0,0,0,720);
  grd.addColorStop(0,'#0b2e1f'); grd.addColorStop(1,'#061a12');
  ctx.fillStyle=grd; ctx.fillRect(0,0,1280,720);
  // header
  ctx.fillStyle='#ffd166'; ctx.font='bold 34px system-ui'; ctx.textAlign='left';
  ctx.fillText('🦎 KOMODO TACTICS — Rimba Rumble',36,48);
  ctx.fillStyle='#cfe8d8'; ctx.font='16px system-ui';
  ctx.fillText(`Ronde ${g.round} · ${g.over?(g.over==='P'?'🏆 KOMODO MENANG!':'💀 CENDRAWASIH MENANG'):g.turn==='P'?'Giliranmu, Komodo!':'Giliran Cendrawasih…'} · KO ${g.kills.P}-${g.kills.E} · Candi ${g.shrineHold.P}-${g.shrineHold.E}`,36,76);
  // board
  const sel=ui.selected;
  const moves = sel&&!sel.moved&&!sel.acted&&g.turn==='P' ? moveRange(g,sel) : [];
  const tgts  = sel&&!sel.acted&&g.turn==='P' ? targets(g,sel) : [];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const [px,py]=cellXY(x,y), t=terr(g,x,y);
    ctx.fillStyle=TCOL[t]; ctx.globalAlpha=0.92;
    roundRect(ctx,px+2,py+2,CELL-4,CELL-4,10); ctx.fill(); ctx.globalAlpha=1;
    if((x+y)%2===0){ctx.fillStyle='rgba(255,255,255,0.05)';roundRect(ctx,px+2,py+2,CELL-4,CELL-4,10);ctx.fill();}
    if(TICON[t]){ctx.font='24px system-ui';ctx.textAlign='center';ctx.fillText(TICON[t],px+CELL/2,py+30);}
    if(ui.hover&&ui.hover.x===x&&ui.hover.y===y){ctx.strokeStyle='#fff';ctx.lineWidth=2;roundRect(ctx,px+3,py+3,CELL-6,CELL-6,10);ctx.stroke();}
  }
  for(const p of moves){const[px,py]=cellXY(p.x,p.y);
    ctx.fillStyle='rgba(120,255,170,0.35)';roundRect(ctx,px+6,py+6,CELL-12,CELL-12,10);ctx.fill();
    ctx.fillStyle='#baffd2';ctx.beginPath();ctx.arc(px+CELL/2,py+CELL/2,7,0,7);ctx.fill();}
  for(const t of tgts){const[px,py]=cellXY(t.x,t.y);
    ctx.strokeStyle='#ff5d5d';ctx.lineWidth=4;roundRect(ctx,px+5,py+5,CELL-10,CELL-10,10);ctx.stroke();
    ctx.fillStyle='#ff5d5d';ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.fillText('⚔',px+CELL/2,py+24);}
  // units
  for(const u of g.units){ if(!u.alive) continue;
    const[px,py]=cellXY(u.x,u.y);
    const bob=Math.sin(time/450+u.id*1.7)*3;
    const lunge=u.lunge>0?u.lunge*14:0;
    const cx=px+CELL/2+(u.lx||0)*lunge*0.4, cy=py+CELL/2+bob+(u.ly||0)*lunge*0.4;
    const done=u.side==='P'&&u.acted;
    ctx.beginPath();ctx.ellipse(cx,py+CELL-14,26,8,0,0,7);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();
    ctx.beginPath();ctx.arc(cx,cy,30,0,7);
    ctx.fillStyle=u.flash>0?'#ffffff':(u.side==='P'?'#e63946':'#f4a261');ctx.fill();
    ctx.lineWidth=sel===u?5:3;ctx.strokeStyle=sel===u?'#ffd166':(u.side==='P'?'#ffb3ab':'#ffe5b4');ctx.stroke();
    ctx.font='30px system-ui';ctx.textAlign='center';ctx.globalAlpha=done?0.45:1;
    ctx.fillText(CLASSES[u.cls].icon,cx,cy+11);ctx.globalAlpha=1;
    if(u.hidden){ctx.font='16px system-ui';ctx.fillText('👻',cx+24,cy-20);}
    if(u.poison>0){ctx.font='15px system-ui';ctx.fillText('☠️',cx-24,cy-20);}
    // hp bar
    ctx.fillStyle='rgba(0,0,0,.55)';roundRect(ctx,px+10,py+CELL-16,CELL-20,10,5);ctx.fill();
    const frac=Math.max(0,u.hp/u.maxHp);
    ctx.fillStyle=frac>0.5?'#51e07a':frac>0.25?'#ffd166':'#ff5d5d';
    if(frac>0){roundRect(ctx,px+11,py+CELL-15,(CELL-22)*frac,8,4);ctx.fill();}
    ctx.fillStyle='#fff';ctx.font='bold 11px system-ui';ctx.fillText(`${u.hp}`,px+CELL/2,py+CELL-7);
  }
  // floating fx
  for(const f of g.fx){const[px,py]=cellXY(f.x,f.y);
    ctx.globalAlpha=Math.max(0,1-f.t/1.1);ctx.fillStyle=f.color;
    ctx.font='bold 24px system-ui';ctx.textAlign='center';
    ctx.fillText(f.text,px+CELL/2,py+20-f.t*42);ctx.globalAlpha=1;}
  drawPanel(ctx,g,ui);
  if(ui.screen==='title') overlay(ctx,'🦎 KOMODO TACTICS','Rimba Rumble — taktik 5v5 di hutan Flores',
    ['Klik unit merah → gerak ke kotak hijau → serang musuh bertanda ⚔',
     'Kuasai Candi 🛕 tengah 4 ronde ATAU habisi semua Cendrawasih!',
     'Hutan/Batu = cover · Bukit = +2 ATK · Special tiap 4 ronde',
     '','▶  KLIK / TAP UNTUK MAIN']);
  if(g.over) overlay(ctx,g.over==='P'?'🏆 MENANG!':'💀 KALAH',
    g.over==='P'?'Rimba milik Komodo!':'Cendrawasih menguasai rimba…',
    [`Ronde ${g.round} · KO ${g.kills.P}-${g.kills.E} · Candi ${g.shrineHold.P}-${g.shrineHold.E}`,
     '','▶  KLIK UNTUK MAIN LAGI (R)']);
  if(ui.paused) overlay(ctx,'⏸ PAUSED','',['P / klik untuk lanjut · R restart · M mute']);
}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function overlay(ctx,title,sub,lines){
  ctx.fillStyle='rgba(3,20,12,0.82)';ctx.fillRect(0,0,1280,720);
  ctx.textAlign='center';ctx.fillStyle='#ffd166';ctx.font='bold 64px system-ui';
  ctx.fillText(title,640,240);
  ctx.fillStyle='#eafff2';ctx.font='24px system-ui';ctx.fillText(sub,640,292);
  ctx.font='20px system-ui';lines.forEach((l,i)=>ctx.fillText(l,640,356+i*36));
}
function drawPanel(ctx,g,ui){
  const x=910,y=104,w=334,h=588;
  ctx.fillStyle='rgba(8,40,26,0.92)';roundRect(ctx,x,y,w,h,16);ctx.fill();
  ctx.strokeStyle='rgba(255,209,102,.5)';ctx.lineWidth=2;roundRect(ctx,x,y,w,h,16);ctx.stroke();
  ctx.textAlign='left';ctx.fillStyle='#ffd166';ctx.font='bold 20px system-ui';
  ctx.fillText('📋 Unit Terpilih',x+18,y+34);
  const u=ui.selected;
  ctx.fillStyle='#eafff2';ctx.font='16px system-ui';
  if(u){const c=CLASSES[u.cls];
    ctx.font='bold 22px system-ui';ctx.fillText(`${c.icon} ${c.name}`,x+18,y+70);
    ctx.font='16px system-ui';
    ctx.fillText(`HP ${u.hp}/${u.maxHp} · ATK ${c.atk+u.atkMod} · DEF ${c.def}`,x+18,y+98);
    ctx.fillText(`Gerak ${c.move} · Jangkauan ${c.range} · ${TNAME[terr(g,u.x,u.y)]}`,x+18,y+122);
    ctx.fillStyle=u.cd===0?'#7CFC9A':'#ffb3ab';
    ctx.fillText(`✨ ${c.special}${u.cd?` (CD ${u.cd})`:''} — ${c.spDesc}`,x+18,y+148);
  } else ctx.fillText('Klik unit merah untuk memilih.',x+18,y+70);
  // buttons
  ui.buttons=[];
  const btn=(id,label,by,color,enabled=true)=>{
    ctx.fillStyle=enabled?color:'#3a4a42';roundRect(ctx,x+18,by,w-36,46,12);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 18px system-ui';ctx.textAlign='center';
    ctx.fillText(label,x+w/2,by+30);ctx.textAlign='left';
    if(enabled)ui.buttons.push({id,x:x+18,y:by,w:w-36,h:46});};
  const canAct=g.turn==='P'&&!g.over&&ui.screen==='play';
  btn('special',u?`✨ SPECIAL: ${CLASSES[u.cls].special}`:'✨ SPECIAL',y+168,'#7b2cbf',canAct&&!!u&&!u.acted&&u.cd===0);
  btn('wait','⏳ TUNGGU (unit ini)',y+224,'#4361ee',canAct&&!!u&&!u.acted);
  btn('end','⏭ AKHIRI GILIRAN',y+280,'#e63946',canAct);
  btn('restart','↻ RESTART (R)',y+336,'#2a9d8f',true);
  ctx.fillStyle='#ffd166';ctx.font='bold 17px system-ui';ctx.fillText('📜 Log Pertempuran',x+18,y+414);
  ctx.fillStyle='#cfe8d8';ctx.font='13.5px system-ui';
  g.log.slice(-9).forEach((l,i)=>ctx.fillText(l.slice(0,44),x+18,y+440+i*19));
  ctx.fillStyle='#8fb8a2';ctx.font='13px system-ui';
  ctx.fillText('P pause · M mute · klik/tap = pilih/gerak/serang',x+18,y+h-14);
}
