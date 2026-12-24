// Offline music renderer (no dependencies). Compose with add*(), then save(). Loops are seamless:
// tails wrap to the start, and the file has PAD seconds of pre/post-roll so codecs cannot click.
import fs from 'fs'; import {execFileSync} from 'child_process';
export const SR=44100, PAD=0.25; const TAU=Math.PI*2; export const hz=m=>440*2**((m-69)/12);
export function rng(s){ return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export class Song{
  constructor(sec,{loop=true,seed=1}={}){ this.n=Math.round(sec*SR); this.loop=loop; this.r=rng(seed); this.L=new Float32Array(this.n); this.R=new Float32Array(this.n); this.wl=new Float32Array(this.n); this.wr=new Float32Array(this.n); }
  // fn(t)->sample, t seconds since note start
  put(at,dur,fn,{gain=.2,pan=0,wet=.25}={}){ const s0=Math.round(at*SR), N=Math.round(dur*SR), a=Math.cos((pan+1)*Math.PI/4)*gain, b=Math.sin((pan+1)*Math.PI/4)*gain;
    for(let i=0;i<N;i++){ let k=s0+i; if(k>=this.n){ if(!this.loop) break; k%=this.n; } const e=Math.min(1,(N-i)/200), v=fn(i/SR)*e; this.L[k]+=v*a; this.R[k]+=v*b; this.wl[k]+=v*a*wet; this.wr[k]+=v*b*wet; } }
  pluck(at,m,o={}){ const f=hz(m), dur=o.dur||2.2, p=SR/f+.5, N=Math.max(2,Math.floor(p-.1)), buf=new Float32Array(N), bright=o.bright??.5; let last=0; for(let i=0;i<N;i++){ const w=this.r()*2-1; last=last*(1-bright)+w*bright; buf[i]=last; }
    const frac=p-N; let i=0,prev=0,ap=0,px=0; const damp=o.damp??.996; this.put(at,dur,()=>{ const x=buf[i], nx=buf[(i+1)%N]; const y=(x+nx)*.5*damp; const c=(1-frac)/(1+frac); ap=c*y+px-c*ap; px=y; buf[i]=ap; i=(i+1)%N; prev=x; return x*2; },{gain:.3,wet:.35,...o}); }
  flute(at,m,dur,o={}){ const f=hz(m); let ph=0,n=0; this.put(at,dur+.15,t=>{ const vib=1+Math.sin(TAU*5.2*t)*.005*Math.min(1,t/.4); ph+=f*vib/SR; n=n*.9+(this.r()*2-1)*.1; const env=Math.min(1,t/.07)*(t>dur?Math.max(0,1-(t-dur)/.15):1); return (Math.sin(TAU*ph)+.22*Math.sin(TAU*2*ph)+.08*Math.sin(TAU*3*ph)+n*.35)*env; },{gain:.14,wet:.5,...o}); }
  saw(at,m,dur,o={}){ const f=hz(m), det=o.det??.006, v=[-1,-.4,.3,1].map(d=>({p:this.r(),f:f*(1+d*det)})); let l1=0,l2=0; const c0=o.cut??1800, ce=o.env??0, a=o.att??.01, rel=o.rel??.12; this.put(at,dur+rel,t=>{ let s=0; for(const q of v){ q.p+=q.f/SR; q.p-=Math.floor(q.p); s+=q.p*2-1; } const cut=Math.min(9000,c0+ce*Math.exp(-t*6)), k=1-Math.exp(-TAU*cut/SR); l1+=k*(s*.25-l1); l2+=k*(l1-l2); return l2*Math.min(1,t/a)*(t>dur?Math.max(0,1-(t-dur)/rel):1); },{gain:.18,wet:.25,...o}); }
  pad(at,ms,dur,o={}){ for(const m of ms) this.saw(at,m,dur,{cut:900,att:dur*.25,rel:dur*.4,gain:.07,wet:.6,det:.009,pan:(this.r()-.5),...o}); }
  brass(at,m,dur,o={}){ this.saw(at,m,dur,{cut:700,env:1800,att:.05,rel:.2,gain:.2,wet:.4,det:.003,...o}); }
  bell(at,m,o={}){ const f=hz(m), d=o.dur||2.5; this.put(at,d,t=>Math.sin(TAU*f*t+Math.sin(TAU*f*3.01*t)*1.4*Math.exp(-t*5))*Math.exp(-t*3/d*1.6),{gain:.12,wet:.5,...o}); }
  sub(at,m,dur,o={}){ const f=hz(m); this.put(at,dur+.05,t=>Math.tanh(Math.sin(TAU*f*t)*1.6+.3*Math.sin(TAU*2*f*t))*Math.min(1,t/.008)*(t>dur?1-(t-dur)/.05:1),{gain:.22,wet:.03,...o}); }
  kick(at,o={}){ this.put(at,.4,t=>Math.sin(TAU*(45*t+(o.sweep??11)*(1-Math.exp(-t*28))/2.8))*Math.exp(-t*9),{gain:.55,wet:.05,...o}); }
  tom(at,f=80,o={}){ this.put(at,1,t=>(Math.sin(TAU*(f*t+f*.02*(1-Math.exp(-t*20))))*Math.exp(-t*5)+(this.r()*2-1)*.25*Math.exp(-t*60)),{gain:.5,wet:.4,...o}); }
  noise(at,dur,o={}){ let lp=0,hp=0; const k=1-Math.exp(-TAU*(o.lp??9000)/SR), h=1-Math.exp(-TAU*(o.hp??200)/SR), dec=o.dec??(4/dur); this.put(at,dur,t=>{ lp+=k*((this.r()*2-1)-lp); hp+=h*(lp-hp); return (lp-hp)*Math.exp(-t*dec); },{gain:.2,wet:.15,...o}); }
  hat(at,o={}){ this.noise(at,o.open?.25:.06,{hp:7000,lp:15000,gain:.13,wet:.05,...o}); }
  snare(at,o={}){ this.noise(at,.22,{hp:900,lp:9000,gain:.32,wet:.3,...o}); this.put(at,.14,t=>Math.sin(TAU*190*t)*Math.exp(-t*28),{gain:.22,wet:.1}); }
  gong(at,o={}){ const P=[1,1.48,2.13,2.97,4.1].map(x=>[x,this.r()*6]); this.put(at,5,t=>P.reduce((s,[x,p],i)=>s+Math.sin(TAU*98*x*t+p)*Math.exp(-t*(.7+i*.35))/(i+1),0)*Math.min(1,t/.02),{gain:.22,wet:.6,...o}); }
  _reverb(size=1){ const run=(src,combs,aps)=>{ const N=this.n, passes=this.loop?2:1, out=new Float32Array(N); const cs=combs.map(d=>({b:new Float32Array(Math.round(d*size)),i:0,l:0})), as=aps.map(d=>({b:new Float32Array(d),i:0})); for(let p=0;p<passes;p++) for(let k=0;k<N;k++){ let s=0; const x=src[k]; for(const c of cs){ const y=c.b[c.i]; c.l=y*.7+c.l*.3; c.b[c.i]=x+c.l*.84; c.i=(c.i+1)%c.b.length; s+=y; } s*.25; for(const a of as){ const y=a.b[a.i], v=s+y*.5; a.b[a.i]=v; a.i=(a.i+1)%a.b.length; s=y-v*.5; } if(p===passes-1) out[k]=s*.3; } return out; };
    return [run(this.wl,[1557,1617,1491,1422],[225,556]),run(this.wr,[1580,1640,1514,1445],[248,579])]; }
  save(path,{size=1.4,kbps=112,peak=.89,wav=false}={}){ const [a,b]=this._reverb(size), N=this.n, P=this.loop?Math.round(PAD*SR):0; const l=new Float32Array(N),r=new Float32Array(N); let e=0; for(let i=0;i<N;i++){ l[i]=this.L[i]+a[i]; r[i]=this.R[i]+b[i]; e+=l[i]**2+r[i]**2; } const g=.16/Math.sqrt(e/(2*N)+1e-9); let mx=0; for(let i=0;i<N;i++){ l[i]=Math.tanh(l[i]*g*1.1); r[i]=Math.tanh(r[i]*g*1.1); mx=Math.max(mx,Math.abs(l[i]),Math.abs(r[i])); } const q=mx>peak?peak/mx:1;
    const T=N+2*P, buf=Buffer.alloc(44+T*4); buf.write('RIFF',0); buf.writeUInt32LE(36+T*4,4); buf.write('WAVEfmt ',8); buf.writeUInt32LE(16,16); buf.writeUInt16LE(1,20); buf.writeUInt16LE(2,22); buf.writeUInt32LE(SR,24); buf.writeUInt32LE(SR*4,28); buf.writeUInt16LE(4,32); buf.writeUInt16LE(16,34); buf.write('data',36); buf.writeUInt32LE(T*4,40);
    for(let i=0;i<T;i++){ const k=((i-P)%N+N)%N; buf.writeInt16LE(Math.round(l[k]*q*32767),44+i*4); buf.writeInt16LE(Math.round(r[k]*q*32767),46+i*4); }
    const w=path.replace(/\.mp3$/,'.wav'); fs.writeFileSync(w,buf); if(!wav){ execFileSync('ffmpeg',['-y','-loglevel','error','-i',w,'-b:a',kbps+'k',path]); fs.unlinkSync(w); } console.log(path.split('/').pop(),(N/SR).toFixed(2)+'s loop','rms',Math.sqrt(e/(2*N)).toFixed(3),'peak',(mx*q).toFixed(2),(fs.statSync(wav?w:path).size/1024|0)+'KB'); return N/SR; }
}
