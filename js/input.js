// Keyboard, mouse and touch input. Discrete actions go to a handler; movement is read as axes.
export const IN = { held: new Set(), stick: { x: 0, y: 0, on: false }, handler: null, touch: false, run: false, rot: 0, cam: { yaw: 0, zoom: 1 } };
const ROT_KEYS = { KeyQ: -1, KeyE: 1, PageUp: -1, PageDown: 1 };
export const turnCam = (d) => { IN.cam.yaw += d; };
export const zoomCam = (f) => { IN.cam.zoom = Math.min(1.7, Math.max(0.55, IN.cam.zoom * f)); };
const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'ok', Enter: 'ok', Space: 'ok', KeyX: 'cancel', Escape: 'cancel', Backspace: 'cancel', KeyC: 'menu', Tab: 'menu', ShiftLeft: 'run', ShiftRight: 'run',
};
const rep = {};
export function emit(a) { if (IN.handler) IN.handler(a); }

export function initInput(root) {
  window.addEventListener('keydown', (e) => {
    if (ROT_KEYS[e.code]) { e.preventDefault(); IN.rot = ROT_KEYS[e.code]; return; }
    if (e.code === 'KeyR') { IN.cam.yaw = 0; IN.cam.zoom = 1; return; }
    const a = KEYS[e.code]; if (!a) return;
    e.preventDefault();
    if (a === 'run') { IN.run = true; return; }
    if (!IN.held.has(a)) { IN.held.add(a); emit(a); if (['up', 'down', 'left', 'right'].includes(a)) rep[a] = 0.32; }
  });
  window.addEventListener('keyup', (e) => { if (ROT_KEYS[e.code] === IN.rot) IN.rot = 0; const a = KEYS[e.code]; if (!a) return; if (a === 'run') { IN.run = false; return; } IN.held.delete(a); delete rep[a]; });
  window.addEventListener('blur', () => { IN.held.clear(); IN.run = false; IN.rot = 0; });
  // Touch controls
  IN.touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const pad = root.querySelector('#tc-pad'), knob = root.querySelector('#tc-knob');
  let pid = null;
  const setStick = (ev) => {
    const r = pad.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (ev.clientX - cx) / (r.width / 2), dy = (ev.clientY - cy) / (r.height / 2);
    const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    const prev = dirOf(IN.stick);
    IN.stick.x = Math.abs(dx) < 0.18 ? 0 : dx; IN.stick.y = Math.abs(dy) < 0.18 ? 0 : dy;
    knob.style.transform = `translate(${dx * 34}px, ${dy * 34}px)`;
    const d = dirOf(IN.stick);
    if (d && d !== prev) { emit(d); rep['s' + d] = 0.35; for (const k of Object.keys(rep)) if (k[0] === 's' && k !== 's' + d) delete rep[k]; }
    if (!d) for (const k of Object.keys(rep)) if (k[0] === 's') delete rep[k];
  };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pid = e.pointerId; pad.setPointerCapture(pid); IN.stick.on = true; setStick(e); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === pid) setStick(e); });
  const end = (e) => { if (e.pointerId !== pid) return; pid = null; IN.stick.on = false; IN.stick.x = IN.stick.y = 0; knob.style.transform = ''; for (const k of Object.keys(rep)) if (k[0] === 's') delete rep[k]; };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  for (const [id, d] of [['tc-rl', -1], ['tc-rr', 1]]) {
    const b = root.querySelector('#' + id);
    const up = () => { if (IN.rot === d) IN.rot = 0; b.classList.remove('down'); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('down'); IN.rot = d; });
    b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
  }
  for (const [id, a] of [['tc-a', 'ok'], ['tc-b', 'cancel'], ['tc-menu', 'menu']]) {
    const b = root.querySelector('#' + id);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('down'); emit(a); });
    b.addEventListener('pointerup', () => b.classList.remove('down')); b.addEventListener('pointerleave', () => b.classList.remove('down'));
  }
}
function dirOf(s) {
  if (!s.x && !s.y) return null;
  if (Math.abs(s.x) > Math.abs(s.y)) return s.x > 0 ? 'right' : 'left';
  return s.y > 0 ? 'down' : 'up';
}
// Auto-repeat for held directions (menus).
export function tickInput(dt) {
  if (IN.rot) IN.cam.yaw += IN.rot * dt * 2.2;
  for (const k of Object.keys(rep)) {
    rep[k] -= dt;
    if (rep[k] <= 0) { rep[k] = 0.09; emit(k[0] === 's' ? k.slice(1) : k); }
  }
}
export function axes() {
  let x = 0, z = 0;
  if (IN.held.has('left')) x -= 1; if (IN.held.has('right')) x += 1; if (IN.held.has('up')) z -= 1; if (IN.held.has('down')) z += 1;
  if (IN.stick.on && (IN.stick.x || IN.stick.y)) { x = IN.stick.x; z = IN.stick.y; }
  // Movement is relative to where the camera faces, so "up" always walks away from the viewer.
  const c = Math.cos(IN.cam.yaw), sn = Math.sin(IN.cam.yaw);
  [x, z] = [x * c + z * sn, -x * sn + z * c];
  return { x, z, run: IN.run || (IN.stick.on && Math.hypot(IN.stick.x, IN.stick.y) > 0.92) };
}
export function clearHeld() { IN.held.clear(); for (const k of Object.keys(rep)) delete rep[k]; }
