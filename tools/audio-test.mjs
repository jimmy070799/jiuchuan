// Proves the game is audible: taps like a player, then measures the signal that reaches the speakers.
import { open } from './play.mjs';
const [, , engine = 'chromium', phone = '1'] = process.argv;
const g = await open(process.cwd(), { phone: phone === '1', engine }), p = g.page;
const rms = (ms = 1500) => p.evaluate(async (ms) => { const A = window.__wx.AU; if (!A.ctx) return { state: 'none' }; const a = A.analyser, d = new Float32Array(a.fftSize); let e = 0, n = 0, pk = 0; const t0 = performance.now(); while (performance.now() - t0 < ms) { a.getFloatTimeDomainData(d); for (const x of d) { e += x * x; pk = Math.max(pk, Math.abs(x)); } n += d.length; await new Promise((r) => setTimeout(r, 40)); } return { state: A.ctx.state, playing: A.playing, source: A.source, rms: +Math.sqrt(e / n).toFixed(4), peak: +pk.toFixed(3) }; }, ms);
await p.waitForFunction(() => window.__wx && document.querySelector('#title .tmenu .li'), null, { timeout: 60000 });
const press = (sel) => phone === '1' ? p.tap(sel) : p.click(sel);
console.log('before tap', await rms(300));
const row = (t) => `#title .tmenu .li:has-text("${t}")`;
await press(row('Sound effects')); await press(row('Sound effects')); await p.waitForTimeout(3500);
console.log('after tap', await rms());
await press(row('Music')); await p.waitForTimeout(900); console.log('music off', await rms(800));
await press(row('Music')); await p.waitForTimeout(900); console.log('music on', await rms(800));
await p.evaluate(() => window.__wx.AU.ctx.suspend()); await p.waitForTimeout(300); console.log('interrupted', await rms(400));
await press('#title .logo'); await p.waitForTimeout(800); console.log('tap again', await rms(800));
for (const t of ['town', 'world', 'sect', 'bamboo', 'desert', 'capital', 'dungeon', 'palace', 'battle', 'boss', 'final', 'ending', 'sad']) { await p.evaluate(async (t) => { const m = await import('./js/audio.js'); m.playMusic(t); }, t); await p.waitForFunction((t) => window.__wx.AU.playing === t, t, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1500); console.log(t, JSON.stringify(await rms(1200))); }
console.log('errors', g.errs, await p.evaluate(() => window.__wx.errors)); await g.close();
