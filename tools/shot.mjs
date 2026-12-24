// node tools/shot.mjs out.png "tools/viewer.html?set=party" [w h]
import { open } from './play.mjs';
const [, , ...jobs] = process.argv; const o = await open(process.cwd(), { query: 'tools/viewer.html?set=none&n=0' });
for (const j of jobs) { const [f, q, w, h] = j.split('|'); await o.page.setViewportSize({ width: +(w || 1400), height: +(h || 560) }); await o.page.goto(o.page.url().split('tools/')[0] + 'tools/viewer.html?' + q); await o.page.waitForFunction(() => document.title === 'ready', null, { timeout: 30000 }).catch(() => o.errs.push('TIMEOUT ' + j)); await o.page.screenshot({ path: f }); }
console.log(o.errs.slice(0, 8).join('\n') || 'no errors'); await o.close();
