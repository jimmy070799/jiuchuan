// Music: rendered loops in assets/music (made by tools/music.mjs), loaded when first needed and cross-faded.
// If a loop cannot be loaded, the live synth below plays a simple tune instead. Sound effects are always live.
export const AU = { ctx: null, music: true, sfx: true, track: null, gen: 0, vol: 0.9, playing: null, source: null, analyser: null };
let master, musicBus, sfxBus, verb, noiseBuf, timer, cur = null, liveBus = null;
const MUSIC_VOL = 0.62, SFX_VOL = 0.62, LIVE_VOL = 0.45, PAD = 0.25; // PAD: extra sound before and after each loop in the files

// ---------- rendered loops ----------
const LOOPS = { title: 58.18181, town: 46.15385, world: 52.17392, sect: 46.66667, bamboo: 44.21052, desert: 44.44444, capital: 41.37932, dungeon: 43.63637, palace: 45.71429, battle: 38.91891, boss: 36.92308, final: 42, ending: 64.86488, sad: 42.85714 }; // loop length in seconds
const BUFS = new Map();
function loadLoop(name) {
  if (BUFS.has(name)) { const e = BUFS.get(name); BUFS.delete(name); BUFS.set(name, e); return e; }
  const p = fetch(new URL(`../assets/music/${name}.mp3`, import.meta.url)).then((r) => { if (!r.ok) throw new Error('music ' + r.status); return r.arrayBuffer(); })
    .then((b) => new Promise((res, rej) => { const q = AU.ctx.decodeAudioData(b, res, rej); if (q && q.catch) q.catch(rej); }));
  BUFS.set(name, p); p.catch(() => BUFS.delete(name));
  while (BUFS.size > 5) BUFS.delete(BUFS.keys().next().value); // decoded loops are large: keep only the last few
  return p;
}
function fadeOut(v, sec = 1.2) {
  if (!v) return; const t = AU.ctx.currentTime;
  v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + sec);
  try { v.src.stop(t + sec + 0.05); } catch (e) { /* already stopped */ }
}
async function startLoop(name, gen) {
  const buf = await loadLoop(name);
  if (gen !== AU.gen) return; // another track was asked for while this one was loading
  const c = AU.ctx, src = c.createBufferSource(), g = c.createGain(), fast = name === 'battle' || name === 'boss' || name === 'final';
  src.buffer = buf; src.loop = true; const extra = Math.max(0, (buf.duration - LOOPS[name]) / 2); src.loopStart = Math.min(PAD, extra); src.loopEnd = src.loopStart + LOOPS[name];
  const t = c.currentTime + 0.03, dur = fast ? 0.25 : 1.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + dur);
  src.connect(g); g.connect(musicBus); src.start(t, src.loopStart);
  fadeOut(cur, fast ? 0.35 : 1.4); cur = { src, g, name }; AU.playing = name; AU.source = 'loop';
  clearInterval(timer);
}

// ---------- phones ----------
// Browsers start sound only after a real tap, and iPhones stop it again after a call or a tab switch, so every tap tries again.
export function installUnlock() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older browsers */ }
  const go = () => { initAudio(); };
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, go, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { const c = AU.ctx; if (!c) return; (document.hidden ? c.suspend() : c.resume()).catch(() => {}); });
}

const SCALES = { gong: [0, 2, 4, 7, 9], shang: [0, 2, 5, 7, 10], yu: [0, 3, 5, 7, 10], jue: [0, 3, 5, 8, 10], zhi: [0, 2, 5, 7, 9] };
const TRACKS = {
  title: { bpm: 64, root: 62, scale: 'gong', lead: 'dizi', bars: 8, pad: true, perc: 'none', seed: 3, harp: true },
  town: { bpm: 96, root: 67, scale: 'gong', lead: 'zheng', bars: 8, bass: true, perc: 'block', seed: 7, harp: true },
  world: { bpm: 84, root: 60, scale: 'zhi', lead: 'dizi', bars: 8, bass: true, perc: 'soft', seed: 11, harp: true },
  sect: { bpm: 72, root: 64, scale: 'yu', lead: 'zheng', bars: 8, pad: true, perc: 'temple', seed: 13 },
  bamboo: { bpm: 70, root: 69, scale: 'yu', lead: 'dizi', bars: 8, pad: true, perc: 'block', seed: 17 },
  desert: { bpm: 98, root: 62, scale: 'shang', lead: 'pipa', bars: 8, bass: true, perc: 'frame', seed: 19 },
  capital: { bpm: 108, root: 65, scale: 'gong', lead: 'zheng', bars: 8, bass: true, perc: 'drum', seed: 23, harp: true },
  dungeon: { bpm: 64, root: 59, scale: 'jue', lead: 'zheng', bars: 8, pad: true, perc: 'heart', seed: 29, sparse: true },
  palace: { bpm: 60, root: 61, scale: 'yu', lead: 'dizi', bars: 8, pad: true, perc: 'gong', seed: 31, sparse: true },
  battle: { bpm: 144, root: 69, scale: 'yu', lead: 'pipa', bars: 8, bass: true, perc: 'battle', seed: 37 },
  boss: { bpm: 152, root: 64, scale: 'jue', lead: 'pipa', bars: 8, bass: true, perc: 'boss', seed: 41 },
  final: { bpm: 158, root: 62, scale: 'yu', lead: 'dizi', bars: 8, bass: true, perc: 'boss', seed: 43, harp: true },
  ending: { bpm: 72, root: 62, scale: 'gong', lead: 'dizi', bars: 8, pad: true, perc: 'soft', seed: 3, harp: true },
  sad: { bpm: 56, root: 57, scale: 'yu', lead: 'dizi', bars: 8, pad: true, perc: 'none', seed: 47, sparse: true },
};

export function initAudio() {
  if (AU.ctx) { if (AU.ctx.state !== 'running' && !document.hidden) AU.ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const ctx = new AC(); AU.ctx = ctx;
  master = ctx.createGain(); master.gain.value = AU.vol;
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = 0.004; lim.release.value = 0.2; AU.analyser = ctx.createAnalyser(); AU.analyser.fftSize = 2048;
  master.connect(lim); lim.connect(ctx.destination); lim.connect(AU.analyser);
  musicBus = ctx.createGain(); musicBus.gain.value = AU.music ? MUSIC_VOL : 0; musicBus.connect(master);
  liveBus = ctx.createGain(); liveBus.gain.value = 0; liveBus.connect(musicBus);
  sfxBus = ctx.createGain(); sfxBus.gain.value = AU.sfx ? SFX_VOL : 0; sfxBus.connect(master);
  // Small hall reverb from decaying noise.
  verb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = 0.32; verb.connect(vg); vg.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  ctx.resume().catch(() => {}); // must happen inside the tap itself
  if (AU.track) { const t = AU.track; AU.track = null; playMusic(t); }
}
export function setMusic(on) { AU.music = on; if (musicBus) musicBus.gain.setTargetAtTime(on ? MUSIC_VOL : 0, AU.ctx.currentTime, 0.1); }
export function setSfx(on) { AU.sfx = on; if (sfxBus) sfxBus.gain.value = on ? SFX_VOL : 0; }

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
function env(g, t, a, peak, d, sus = 0.0001) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(sus, 0.0001), t + a + d); }
function out(node, bus, wet = 0.5) { node.connect(bus); if (wet > 0) { const s = AU.ctx.createGain(); s.gain.value = wet; node.connect(s); s.connect(verb); } }

function zheng(t, f, v = 0.3, dur = 1.4, bus = liveBus) {
  const c = AU.ctx, g = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(900, t + dur);
  for (const [mul, amp, type] of [[1, 1, 'triangle'], [2, 0.35, 'sine'], [3, 0.12, 'sine']]) {
    const o = c.createOscillator(), og = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f * mul * 1.018, t); o.frequency.exponentialRampToValueAtTime(f * mul, t + 0.05);
    og.gain.value = amp; o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.1);
  }
  env(g, t, 0.004, v, dur); lp.connect(g); out(g, bus, 0.45);
}
function dizi(t, f, dur, v = 0.16, bus = liveBus) {
  const c = AU.ctx, g = c.createGain(), o = c.createOscillator(), o2 = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), lp = c.createBiquadFilter();
  o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2;
  lfo.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.35, dur * 0.6));
  lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  const o2g = c.createGain(); o2g.gain.value = 0.18; o2.connect(o2g);
  lp.type = 'lowpass'; lp.frequency.value = 2600; o.connect(lp); o2g.connect(lp); lp.connect(g);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.06); g.gain.setValueAtTime(v * 0.85, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.12);
  // breath
  const n = c.createBufferSource(); n.buffer = noiseBuf; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3; const ng = c.createGain(); ng.gain.value = v * 0.15;
  n.connect(bp); bp.connect(ng); ng.connect(g);
  for (const x of [o, o2, lfo, n]) { x.start(t); x.stop(t + dur + 0.2); }
  out(g, bus, 0.55);
}
function pipa(t, f, dur, v = 0.14) {
  const n = Math.max(1, Math.floor(dur / 0.07));
  for (let i = 0; i < n; i++) zheng(t + i * 0.07, f, v * (i === 0 ? 1.4 : 0.8), 0.25);
}
function bass(t, f, dur, v = 0.22) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); out(g, liveBus, 0.1); o.start(t); o.stop(t + dur + 0.05);
}
function pad(t, f, dur, v = 0.05) {
  const c = AU.ctx, g = c.createGain();
  for (const m of [1, 1.5, 2]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * m; o.detune.value = (Math.random() - 0.5) * 8; o.connect(g); o.start(t); o.stop(t + dur + 0.6); }
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.5);
  out(g, liveBus, 0.8);
}
function drum(t, kind, v = 1, bus = liveBus) {
  const c = AU.ctx;
  if (kind === 'big' || kind === 'heart') {
    const o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(kind === 'heart' ? 70 : 110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.3);
    env(g, t, 0.003, 0.6 * v, 0.45); o.connect(g); out(g, bus, 0.25); o.start(t); o.stop(t + 0.6);
  } else if (kind === 'block' || kind === 'frame') {
    const n = c.createBufferSource(); n.buffer = noiseBuf; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = kind === 'block' ? 1900 : 500; bp.Q.value = kind === 'block' ? 8 : 2;
    const g = c.createGain(); env(g, t, 0.002, 0.5 * v, kind === 'block' ? 0.08 : 0.15); n.connect(bp); bp.connect(g); out(g, bus, 0.3); n.start(t, Math.random() * 0.5); n.stop(t + 0.2);
  } else if (kind === 'hat') {
    const n = c.createBufferSource(); n.buffer = noiseBuf; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000;
    const g = c.createGain(); env(g, t, 0.002, 0.18 * v, 0.05); n.connect(hp); hp.connect(g); out(g, bus, 0.1); n.start(t, Math.random() * 0.5); n.stop(t + 0.1);
  } else if (kind === 'gong') {
    const g = c.createGain(); env(g, t, 0.01, 0.28 * v, 3.5);
    for (const [m, a] of [[1, 1], [1.48, 0.6], [2.13, 0.4], [2.97, 0.25], [4.1, 0.15]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(110 * m, t); o.frequency.linearRampToValueAtTime(104 * m, t + 3); const og = c.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + 3.8); }
    out(g, bus, 0.7);
  } else if (kind === 'snare') {
    const n = c.createBufferSource(); n.buffer = noiseBuf; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1200; bp.Q.value = 0.8;
    const g = c.createGain(); env(g, t, 0.002, 0.35 * v, 0.12); n.connect(bp); bp.connect(g); out(g, bus, 0.3); n.start(t, Math.random() * 0.5); n.stop(t + 0.2);
  }
}

function rngOf(seed) { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
// Build one looped piece: melody phrases AA'BA over pentatonic degrees.
function compose(T) {
  const r = rngOf(T.seed * 7919);
  const sc = SCALES[T.scale];
  const deg = (d) => T.root + sc[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5);
  const rhythms = T.bpm > 130
    ? [[1, 1, 1, 1, 1, 1, 1, 1], [2, 1, 1, 2, 2], [1, 1, 2, 1, 1, 2], [3, 1, 2, 2]]
    : [[2, 2, 2, 2], [3, 1, 2, 2], [2, 1, 1, 4], [4, 2, 2], [1, 1, 2, 4], [6, 2]];
  const phrase = (start, end) => {
    const notes = []; let d = start;
    for (let bar = 0; bar < 2; bar++) {
      const rh = rhythms[Math.floor(r() * rhythms.length)];
      let pos = bar * 8;
      rh.forEach((len, i) => {
        const last = bar === 1 && i === rh.length - 1;
        if (last) d = end; else { const step = [-2, -1, -1, 1, 1, 2, 0, 3, -3][Math.floor(r() * 9)]; d = Math.max(0, Math.min(9, d + step)); }
        const rest = T.sparse && !last && r() < 0.3;
        if (!rest) notes.push({ s: pos, len, d });
        pos += len;
      });
    }
    return notes;
  };
  const A = phrase(5, 4), B = phrase(7, 5), A2 = A.map((n) => ({ ...n })), C = phrase(6, 5);
  A2[A2.length - 1].d = 5; // A' resolves to the tonic
  const mel = [];
  [A, A2, B, C].forEach((ph, i) => ph.forEach((n) => mel.push({ ...n, s: n.s + i * 16 })));
  const bassLine = []; const roots = [0, 0, 3, 4, 0, 2, 3, 0];
  for (let b = 0; b < 8; b++) bassLine.push({ s: b * 8, d: roots[b] });
  return { mel, bassLine, deg, steps: 64 };
}

export function playMusic(name) {
  if (AU.track === name) return;
  AU.track = name;
  if (!AU.ctx || !TRACKS[name]) return;
  const gen = ++AU.gen;
  if (AU.playing === name && cur && cur.name === name) return; // still sounding (short jingle in between)
  if (!LOOPS[name]) { liveMusic(name, gen); return; }
  startLoop(name, gen).catch((e) => { if (gen !== AU.gen) return; console.warn('Music file not available, using the simple tune:', name, e && e.message); liveMusic(name, gen); });
}
function liveMusic(name, gen) {
  const ctx = AU.ctx, T = TRACKS[name];
  fadeOut(cur, 0.5); cur = null; AU.playing = name; AU.source = 'live';
  const piece = compose(T);
  const stepDur = 60 / T.bpm / 2;
  let step = 0, next = ctx.currentTime + 0.1;
  liveBus.gain.cancelScheduledValues(ctx.currentTime);
  liveBus.gain.setValueAtTime(0.0001, ctx.currentTime); liveBus.gain.exponentialRampToValueAtTime(LIVE_VOL, ctx.currentTime + 0.6);
  clearInterval(timer);
  const once = name === 'victory';
  timer = setInterval(() => {
    if (gen !== AU.gen) return;
    while (next < ctx.currentTime + 0.35) {
      const s = step % piece.steps, t = next;
      for (const n of piece.mel) if (n.s === s) {
        const f = mtof(piece.deg(n.d) + 12 * (T.lead === 'dizi' ? 1 : 0));
        const dur = n.len * stepDur;
        if (T.lead === 'zheng') zheng(t, f, 0.26, Math.max(0.8, dur * 1.6));
        else if (T.lead === 'dizi') dizi(t, f, dur * 0.95);
        else pipa(t, f, dur * 0.9);
      }
      if (T.harp && s % 4 === 2) zheng(t, mtof(piece.deg(Math.floor((s / 4) % 3) * 2) - 12), 0.08, 1.2);
      for (const b of piece.bassLine) if (b.s === s) {
        const f = mtof(piece.deg(b.d) - 24);
        if (T.bass) bass(t, f, stepDur * 7.5, 0.2);
        if (T.pad) pad(t, mtof(piece.deg(b.d) - 12), stepDur * 8, 0.035);
      }
      const p = T.perc, beat = s % 8;
      if (p === 'block' && (beat === 0 || beat === 3 || beat === 6)) drum(t, 'block', 0.6);
      if (p === 'soft' && beat === 0) drum(t, 'big', 0.35);
      if (p === 'temple' && s % 16 === 0) drum(t, 'block', 0.9);
      if (p === 'temple' && s % 32 === 0) drum(t, 'gong', 0.4);
      if (p === 'frame') { if (beat === 0 || beat === 5) drum(t, 'big', 0.6); if (beat === 2 || beat === 3 || beat === 6) drum(t, 'frame', 0.5); }
      if (p === 'drum') { if (beat === 0 || beat === 4) drum(t, 'big', 0.6); if (beat % 2 === 1) drum(t, 'block', 0.35); }
      if (p === 'heart' && (beat === 0 || beat === 1)) drum(t, 'heart', beat === 0 ? 0.6 : 0.4);
      if (p === 'gong' && s % 32 === 0) drum(t, 'gong', 0.5);
      if (p === 'gong' && beat === 4) drum(t, 'heart', 0.4);
      if (p === 'battle') { if (beat === 0 || beat === 3 || beat === 6) drum(t, 'big', 0.75); if (beat === 4) drum(t, 'snare', 0.8); drum(t, 'hat', 0.6); }
      if (p === 'boss') { if (beat % 2 === 0) drum(t, 'big', 0.8); if (beat === 4) drum(t, 'snare', 1); if (s % 32 === 0) drum(t, 'gong', 0.6); drum(t, 'hat', 0.5); }
      next += stepDur; step++;
      if (once && step >= piece.steps) { clearInterval(timer); break; }
    }
  }, 60);
}

export function jingle(kind) {
  if (!AU.ctx) return;
  const t = AU.ctx.currentTime + 0.05;
  const seqs = {
    victory: [[62, 0], [67, 0.1], [69, 0.2], [74, 0.3], [71, 0.55], [74, 0.68], [79, 0.82], [55, 0.82]],
    level: [[72, 0], [74, 0.07], [76, 0.14], [79, 0.21], [81, 0.28], [84, 0.36]],
    chapter: [[50, 0], [57, 0.02], [62, 0.35], [69, 0.7], [74, 1.05]],
  };
  clearInterval(timer); AU.track = null; AU.gen++;
  if (cur) { // dip the music under the jingle; a battle tune ends with the victory call
    if (kind === 'victory') { fadeOut(cur, 0.5); cur = null; AU.playing = null; }
    else { const g = cur.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.35, t + 0.15); g.linearRampToValueAtTime(1, t + 2.2); }
  }
  for (const [m, dt] of seqs[kind] || []) zheng(t + dt, mtof(m), 0.3, 1.6, sfxBus);
  if (kind === 'victory') { drum(t, 'big', 0.8, sfxBus); drum(t + 0.3, 'big', 0.6, sfxBus); drum(t + 0.82, 'gong', 0.5, sfxBus); dizi(t + 0.82, mtof(86), 0.9, 0.12, sfxBus); }
  if (kind === 'chapter') drum(t, 'gong', 0.8, sfxBus);
}

export function sfx(name) {
  if (!AU.ctx || !AU.sfx) return;
  const c = AU.ctx, t = c.currentTime + 0.01;
  const noise = (dur, type, f, q, v, sweepTo) => {
    const n = c.createBufferSource(); n.buffer = noiseBuf; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (sweepTo) fl.frequency.exponentialRampToValueAtTime(sweepTo, t + dur); fl.Q.value = q;
    const g = c.createGain(); env(g, t, 0.005, v, dur); n.connect(fl); fl.connect(g); out(g, sfxBus, 0.25); n.start(t, Math.random() * 0.4); n.stop(t + dur + 0.05);
  };
  const tone = (f, dur, type = 'sine', v = 0.2, f2) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); env(g, t, 0.004, v, dur); o.connect(g); out(g, sfxBus, 0.2); o.start(t); o.stop(t + dur + 0.05); };
  const clang = (v) => { for (const [f, a] of [[1240, 1], [1875, 0.7], [2930, 0.6], [4210, 0.4]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f * (0.97 + Math.random() * 0.06); env(g, t, 0.002, v * a, 0.35); o.connect(g); out(g, sfxBus, 0.4); o.start(t); o.stop(t + 0.42); } }; // steel on steel
  switch (name) {
    case 'cursor': drum(t, 'block', 0.3, sfxBus); break;
    case 'ok': zheng(t, 880, 0.18, 0.4, sfxBus); break;
    case 'cancel': tone(500, 0.08, 'triangle', 0.1, 300); break;
    case 'hit': noise(0.03, 'bandpass', 2600, 1, 0.5); noise(0.16, 'lowpass', 1500, 1, 0.7); tone(150, 0.2, 'sine', 0.6, 48); break;
    case 'crit': noise(0.04, 'highpass', 3500, 1, 0.6); noise(0.3, 'lowpass', 2200, 1, 0.8); tone(190, 0.4, 'sine', 0.7, 38); clang(0.2); break;
    case 'slash': noise(0.2, 'bandpass', 6500, 2.5, 0.5, 1100); clang(0.11); break;
    case 'whoosh': noise(0.35, 'bandpass', 600, 1.5, 0.35, 3000); break;
    case 'miss': noise(0.2, 'highpass', 3000, 1, 0.15, 6000); break;
    case 'heal': [0, 4, 7, 12].forEach((m, i) => zheng(t + i * 0.07, mtof(76 + m), 0.15, 0.8, sfxBus)); break;
    case 'buff': [0, 7, 12].forEach((m, i) => zheng(t + i * 0.05, mtof(69 + m), 0.15, 0.6, sfxBus)); break;
    case 'poison': for (let i = 0; i < 4; i++) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(300 + i * 80, t + i * 0.06); o.frequency.exponentialRampToValueAtTime(150, t + i * 0.06 + 0.08); env(g, t + i * 0.06, 0.005, 0.1, 0.08); o.connect(g); g.connect(sfxBus); o.start(t + i * 0.06); o.stop(t + i * 0.06 + 0.12); } break;
    case 'encounter': drum(t, 'gong', 0.6, sfxBus); noise(0.6, 'bandpass', 300, 1, 0.4, 4000); break;
    case 'chest': noise(0.18, 'lowpass', 700, 2, 0.5, 250); [0, 2, 5, 9].forEach((m, i) => zheng(t + i * 0.06, mtof(72 + m), 0.2, 0.7, sfxBus)); break;
    case 'coin': [2093, 2794, 3520].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; env(g, t + i * 0.05, 0.002, 0.09, 0.22); o.connect(g); out(g, sfxBus, 0.3); o.start(t + i * 0.05); o.stop(t + i * 0.05 + 0.3); }); break;
    case 'ult': drum(t, 'gong', 1, sfxBus); noise(1.2, 'bandpass', 200, 1, 0.5, 6000); break;
    case 'qi': noise(0.5, 'bandpass', 400, 4, 0.35, 2500); break;
    case 'step': noise(0.05, 'lowpass', 600, 1, 0.05); break;
  }
}
