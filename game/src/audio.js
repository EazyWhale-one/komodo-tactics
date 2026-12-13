// Synthesized WebAudio SFX — no audio files, no network.
let ctx=null, muted=false;
export function setMuted(m){ muted=m; }
export function isMuted(){ return muted; }
function ac(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(ctx&&ctx.state==='suspended') ctx.resume(); return ctx; }
function tone(f0,f1,dur,type='sine',vol=0.12,delay=0){
  if(muted) return; const c=ac(); if(!c) return;
  const t=c.currentTime+delay, o=c.createOscillator(), g=c.createGain();
  o.type=type; o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+0.02);
}
export const sfx={
  select(){ tone(660,880,0.07,'triangle',0.06); },
  move(){ tone(300,420,0.09,'sine',0.05); },
  attack(){ tone(220,70,0.16,'sawtooth',0.13); tone(900,300,0.08,'square',0.05); },
  special(){ [523,659,784,1046].forEach((f,i)=>tone(f,f,0.14,'triangle',0.09,i*0.06)); },
  heal(){ [392,523,659].forEach((f,i)=>tone(f,f*1.2,0.16,'sine',0.08,i*0.07)); },
  ko(){ tone(400,50,0.45,'sawtooth',0.14); },
  turn(){ tone(440,660,0.12,'triangle',0.07); },
  win(){ [523,659,784,1046,1318].forEach((f,i)=>tone(f,f,0.25,'triangle',0.11,i*0.11)); },
  lose(){ [392,330,262,196].forEach((f,i)=>tone(f,f*0.9,0.3,'sine',0.1,i*0.14)); },
  click(){ tone(800,800,0.04,'square',0.04); },
};
