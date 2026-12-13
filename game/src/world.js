// Komodo Tactics — pure turn-based tactics simulation (no DOM).
// Grid 10x7, terrain cover, 5v5 classes, move+attack, specials, enemy AI.
export const W = 10, H = 7;
export const TERRAIN = { plain:0, forest:1, hill:2, water:3, rock:4, shrine:5 };
export const TNAME = ['Savana','Hutan','Bukit','Rawa','Batu','Candi'];
export const TDEF  = [0, 2, 1, 0, 3, 1];       // defense bonus standing there
export const TCOST = [1, 2, 2, 3, 99, 1];      // movement cost to enter

const MAP = [
  '..........',
  '.F..R..F..',
  '..H.WW.H..',
  '.F..S...F.',
  '..H.WW.H..',
  '.F..R..F..',
  '..........',
];
const TCHAR = { '.':0, F:1, H:2, W:3, R:4, S:5 };

export const CLASSES = {
  brute:  { name:'Komodo Brute',  icon:'🦎', hp:34, atk:11, def:3, move:3, range:1, special:'Tail Slam',   spDesc:'AoE 8 dmg di sekitar' },
  ranger: { name:'Rusa Ranger',   icon:'🏹', hp:22, atk:9,  def:1, move:4, range:3, special:'Rain Arrow',  spDesc:'12 dmg jarak jauh' },
  shaman: { name:'Dukun Rimba',   icon:'🌿', hp:20, atk:7,  def:1, move:3, range:2, special:'Heal Aura',   spDesc:'Pulihkan sekutu +12' },
  lancer: { name:'Tombak Flores', icon:'🗡️', hp:26, atk:10, def:2, move:5, range:1, special:'Charge',      spDesc:'14 dmg + dorong' },
  scout:  { name:'Kancil Scout',  icon:'🐭', hp:18, atk:8,  def:0, move:6, range:1, special:'Smoke Veil',  spDesc:'Tak bisa diserang 1 ronde' },
  bird:   { name:'Cendrawasih',   icon:'🦜', hp:28, atk:11, def:2, move:4, range:2, special:'Wing Gust',   spDesc:'AoE 7 dmg di sekitar' },
  horn:   { name:'Anoa Horn',     icon:'🐃', hp:40, atk:11, def:4, move:3, range:1, special:'Horn Quake',  spDesc:'AoE 8 dmg di sekitar' },
  snake:  { name:'Ular Sanca',    icon:'🐍', hp:20, atk:9,  def:1, move:4, range:2, special:'Venom Spit',  spDesc:'11 dmg + racun' },
  tiger:  { name:'Harimau Bayang',icon:'🐯', hp:30, atk:13, def:2, move:5, range:1, special:'Pounce',      spDesc:'15 dmg terjangan' },
  bat:    { name:'Kelelawar',     icon:'🦇', hp:18, atk:8,  def:0, move:6, range:1, special:'Sonic Screech',spDesc:'Musuh sekitar -ATK' },
};

let uid = 1;
function unit(cls, side, x, y) {
  const c = CLASSES[cls];
  return { id: uid++, cls, side, x, y, hp: c.hp, maxHp: c.hp, moved:false, acted:false,
           cd:0, poison:0, atkMod:0, hidden:false, alive:true, flash:0, lunge:0, lx:0, ly:0 };
}

export function newGame(seed = 7) {
  uid = 1;
  const terrain = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) terrain.push(TCHAR[MAP[y][x]]);
  const units = [
    unit('brute','P',1,3), unit('ranger','P',0,1), unit('shaman','P',0,5),
    unit('lancer','P',1,1), unit('scout','P',1,5),
    unit('bird','E',8,3), unit('horn','E',9,3), unit('snake','E',9,1),
    unit('tiger','E',8,1), unit('bat','E',8,5),
  ];
  return { terrain, units, turn:'P', round:1, over:null, shrineHold:{P:0,E:0},
           log:['Ronde 1 — giliran Komodo! Rebut Candi tengah atau habisi musuh.'],
           fx:[], seed, rngState: seed * 2654435761 >>> 0, kills:{P:0,E:0} };
}
export function rng(g){ g.rngState = (g.rngState * 1664525 + 1013904223) >>> 0; return g.rngState / 4294967296; }
export const idx = (x,y)=> y*W+x;
export const inB = (x,y)=> x>=0 && y>=0 && x<W && y<H;
export const terr = (g,x,y)=> g.terrain[idx(x,y)];
export const unitAt = (g,x,y)=> g.units.find(u=>u.alive && u.x===x && u.y===y) || null;
export const dist = (a,b)=> Math.abs(a.x-b.x)+Math.abs(a.y-b.y);

// Dijkstra movement range honoring terrain cost + blocking units.
export function moveRange(g, u) {
  const c = CLASSES[u.cls], best = new Map(), q = [[u.x,u.y,0]];
  best.set(idx(u.x,u.y), 0);
  while (q.length) {
    q.sort((a,b)=>a[2]-b[2]); const [x,y,d] = q.shift();
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx=x+dx, ny=y+dy; if (!inB(nx,ny)) continue;
      const cost = TCOST[terr(g,nx,ny)]; if (cost>50) continue;
      const occ = unitAt(g,nx,ny); if (occ && occ.side!==u.side) continue;
      const nd = d+cost; if (nd>c.move) continue;
      if (best.has(idx(nx,ny)) && best.get(idx(nx,ny))<=nd) continue;
      best.set(idx(nx,ny), nd); q.push([nx,ny,nd]);
    }
  }
  const out = [];
  for (const k of best.keys()) { const x=k%W, y=(k/W)|0; if (!unitAt(g,x,y)) out.push({x,y}); }
  return out;
}
export function targets(g, u) {
  const c = CLASSES[u.cls];
  return g.units.filter(t=>t.alive && t.side!==u.side && !t.hidden && dist(u,t)<=c.range);
}
function damage(g, atk, def, base, label) {
  const cover = TDEF[terr(g,def.x,def.y)];
  const hillBonus = terr(g,atk.x,atk.y)===2 ? 2 : 0;
  const variance = Math.floor(rng(g)*3); // 0..2
  const dmg = Math.max(1, base + hillBonus + variance - CLASSES[def.cls].def - cover);
  def.hp -= dmg; def.flash = 1;
  g.fx.push({x:def.x,y:def.y,text:'-'+dmg,color:'#ffd166',t:0});
  g.log.push(`${CLASSES[atk.cls].name} ${label} ${CLASSES[def.cls].name}: -${dmg} HP${cover?' (cover!)':''}`);
  if (def.hp<=0 && def.alive) { def.alive=false; def.hp=0; g.kills[atk.side]++;
    g.fx.push({x:def.x,y:def.y,text:'KO!',color:'#ff5d5d',t:0});
    g.log.push(`💀 ${CLASSES[def.cls].name} tumbang!`); }
  return dmg;
}
export function doMove(g, u, x, y) {
  if (u.moved || u.acted) return false;
  if (!moveRange(g,u).some(p=>p.x===x&&p.y===y)) return false;
  u.x=x; u.y=y; u.moved=true;
  g.log.push(`${CLASSES[u.cls].name} bergerak ke ${TNAME[terr(g,x,y)]}.`);
  return true;
}
export function doAttack(g, u, t) {
  if (u.acted || !targets(g,u).includes(t)) return false;
  u.acted=true; u.moved=true; u.lunge=1; u.lx=t.x-u.x; u.ly=t.y-u.y;
  damage(g,u,t,CLASSES[u.cls].atk+u.atkMod,'menyerang');
  // counterattack if defender survives and attacker in its range
  if (t.alive && !u.hidden && dist(u,t)<=CLASSES[t.cls].range && rng(g)<0.75)
    damage(g,t,u,Math.ceil(CLASSES[t.cls].atk*0.6),'membalas');
  checkEnd(g); return true;
}
export function doSpecial(g, u, t) {
  if (u.acted || u.cd>0) return false;
  const c = CLASSES[u.cls]; u.acted=true; u.moved=true; u.cd=3; u.lunge=1;
  g.log.push(`✨ ${c.name}: ${c.special}!`);
  const foes = g.units.filter(e=>e.alive && e.side!==u.side && !e.hidden);
  if (u.cls==='shaman') {
    for (const a of g.units.filter(a=>a.alive&&a.side===u.side&&dist(u,a)<=2)) {
      const heal = Math.min(12, a.maxHp-a.hp); a.hp+=heal;
      g.fx.push({x:a.x,y:a.y,text:'+'+heal,color:'#7CFC9A',t:0}); }
  } else if (u.cls==='scout') { u.hidden=true; g.fx.push({x:u.x,y:u.y,text:'HIDDEN',color:'#b8f1ff',t:0});
  } else if (['brute','bird','horn'].includes(u.cls)) {
    for (const e of foes.filter(e=>dist(u,e)<=1)) damage(g,u,e,8,'menghantam area ke');
  } else if (u.cls==='bat') {
    for (const e of foes.filter(e=>dist(u,e)<=2)) { e.atkMod=-3; g.fx.push({x:e.x,y:e.y,text:'-ATK',color:'#c39bff',t:0}); }
  } else if (t && foes.includes(t)) {
    const base = {ranger:12,lancer:14,snake:11,tiger:15}[u.cls] || 12;
    damage(g,u,t,base,'special ke');
    if (u.cls==='snake' && t.alive) { t.poison=3; g.log.push('☠️ Racun bekerja!'); }
    if (u.cls==='lancer' && t.alive) { const dx=Math.sign(t.x-u.x), dy=Math.sign(t.y-u.y);
      if (inB(t.x+dx,t.y+dy) && !unitAt(g,t.x+dx,t.y+dy) && TCOST[terr(g,t.x+dx,t.y+dy)]<50){t.x+=dx;t.y+=dy;} }
  } else { u.acted=false; u.moved=false; u.cd=0; return false; }
  checkEnd(g); return true;
}
export function doWait(g,u){ u.acted=true; u.moved=true; }
function checkEnd(g){
  const p=g.units.some(u=>u.alive&&u.side==='P'), e=g.units.some(u=>u.alive&&u.side==='E');
  if (!p) g.over='E'; else if (!e) g.over='P';
}
export function endTurn(g){
  if (g.over) return;
  // shrine hold: side occupying shrine at end of its turn scores
  const s = g.units.find(u=>u.alive && terr(g,u.x,u.y)===5);
  if (s && s.side===g.turn) { g.shrineHold[s.side]++;
    g.log.push(`🛕 ${s.side==='P'?'Komodo':'Cendrawasih'} menguasai Candi (${g.shrineHold[s.side]}/4)!`);
    if (g.shrineHold[s.side]>=4) { g.over=s.side; return; } }
  g.turn = g.turn==='P' ? 'E' : 'P';
  if (g.turn==='P') g.round++;
  for (const u of g.units.filter(u=>u.side===g.turn && u.alive)) {
    u.moved=false; u.acted=false; u.hidden=false; if (u.cd>0) u.cd--;
    if (u.atkMod<0) u.atkMod=0;
    if (u.poison>0){ u.poison--; u.hp-=3; u.flash=1;
      g.fx.push({x:u.x,y:u.y,text:'☠-3',color:'#a6ff7a',t:0});
      if (u.hp<=0){u.alive=false;u.hp=0;g.log.push(`💀 ${CLASSES[u.cls].name} mati keracunan!`);} }
  }
  checkEnd(g);
  g.log.push(g.turn==='P' ? `— Ronde ${g.round}: giliran Komodo —` : '— Giliran Cendrawasih —');
}
// Greedy AI: heal/aoe specials, attack weakest reachable, else advance to shrine/nearest foe.
export function aiTurn(g){
  const acts=[];
  for (const u of g.units.filter(u=>u.alive&&u.side==='E')) {
    if (g.over) break;
    const foes=()=>g.units.filter(t=>t.alive&&t.side==='P'&&!t.hidden);
    if (u.cd===0 && ['brute','bird','horn','bat'].includes(u.cls) &&
        foes().filter(t=>dist(u,t)<=1).length>=2){ doSpecial(g,u); acts.push(u.cls+':special'); continue; }
    let t = targets(g,u).sort((a,b)=>(terr(g,b.x,b.y)===5)-(terr(g,a.x,a.y)===5)||a.hp-b.hp)[0];
    if (!t) {
      const spots = moveRange(g,u);
      const goal = foes().sort((a,b)=>dist(u,a)-dist(u,b))[0];
      let best=null, bestScore=1e9;
      for (const p of spots){
        let score = goal ? Math.abs(p.x-goal.x)+Math.abs(p.y-goal.y) : 0;
        if (terr(g,p.x,p.y)===5) score-=4;
        score -= TDEF[terr(g,p.x,p.y)]*0.7;
        // prefer spot that can attack after moving
        const canHit = foes().some(f=>Math.abs(p.x-f.x)+Math.abs(p.y-f.y)<=CLASSES[u.cls].range);
        if (canHit) score-=6;
        if (score<bestScore){bestScore=score;best=p;}
      }
      if (best && (best.x!==u.x||best.y!==u.y)){ doMove(g,u,best.x,best.y); acts.push(u.cls+':move'); }
      t = targets(g,u).sort((a,b)=>(terr(g,b.x,b.y)===5)-(terr(g,a.x,a.y)===5)||a.hp-b.hp)[0];
    }
    if (t && !u.acted){
      if (u.cd===0 && (t.hp<=14 || rng(g)<0.35) && !['shaman','scout'].includes(u.cls))
        { doSpecial(g,u,t); acts.push(u.cls+':special'); }
      else { doAttack(g,u,t); acts.push(u.cls+':attack'); }
    } else if (!u.acted) doWait(g,u);
  }
  if (!g.over) endTurn(g);
  return acts;
}
// Headless AI-vs-AI using same greedy logic mirrored for player side (sim/tests).
export function autoPlayerTurn(g){
  for (const u of g.units.filter(u=>u.alive&&u.side==='P')) {
    if (g.over) break;
    let t=targets(g,u).sort((a,b)=>a.hp-b.hp)[0];
    if (!t){
      const goal=g.units.filter(e=>e.alive&&e.side==='E').sort((a,b)=>dist(u,a)-dist(u,b))[0];
      let best=null,bs=1e9;
      for (const p of moveRange(g,u)){ let s=goal?Math.abs(p.x-goal.x)+Math.abs(p.y-goal.y):0;
        if (terr(g,p.x,p.y)===5)s-=4;
        if (g.units.some(f=>f.alive&&f.side==='E'&&Math.abs(p.x-f.x)+Math.abs(p.y-f.y)<=CLASSES[u.cls].range))s-=6;
        if(s<bs){bs=s;best=p;} }
      if(best) doMove(g,u,best.x,best.y);
      t=targets(g,u).sort((a,b)=>a.hp-b.hp)[0];
    }
    if (t&&!u.acted) doAttack(g,u,t); else if(!u.acted) doWait(g,u);
  }
  if(!g.over) endTurn(g);
}
