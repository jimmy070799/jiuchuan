// node tools/maps.mjs outdir modern|ps1 map1,map2:tx:tz ...   screenshots of maps in the real game + fps
import { open, fps } from './play.mjs';
const [, , dir, mode, ...list] = process.argv; const phone = process.env.PHONE === '1', o = await open(process.cwd(), { phone, landscape: process.env.LAND === '1' }); const p = o.page;
await p.evaluate((m) => localStorage.setItem('wx_settings', JSON.stringify({ gfx: m, crt: true, music: false, sfx: false, enc: 0 })), mode); await p.reload(); await p.waitForFunction(() => window.__wx && __wx.mode === 'title', null, { timeout: 60000 });
await p.evaluate(async () => { __wx.newGame(); await new Promise((r) => setTimeout(r, 500)); __wx.G.ui.hideTitle && __wx.G.ui.hideTitle(); document.getElementById('title').classList.add('hidden'); __wx.noEnc = true; __wx.G.fadeIn(0); });
for (const it of list) {
  const [m, x, z, d] = it.split(':'); if (m === 'battle') { await p.evaluate(([t, st]) => { __wx.battle(t.split('+'), { stage: st }); }, [x, z]); await p.waitForTimeout(3500); }
  else { await p.evaluate(async ([m, x, z, d]) => { await __wx.warp(m, x ? +x : undefined, z ? +z : undefined, d ? +d : 0); }, [m, x, z, d]); await p.waitForTimeout(1800); }
  const f = await fps(p, 1500), info = await p.evaluate(() => { const r = __wx.G.field, i = window.__info; return [r.id, i && i.render.triangles, i && i.render.calls]; });
  await p.screenshot({ path: `${dir}/${m}${x ? '_' + x.slice(0, 8) : ''}_${mode}${phone ? '_ph' : ''}.png` }); console.log(it, 'fps', f, ...info);
}
console.log(o.errs.slice(0, 10).join('\n') || 'no errors', await p.evaluate(() => __wx.errors)); await o.close();
