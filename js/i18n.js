// Every player-facing string is a {en, zh} pair; names of things live with their data.
export const I18N = { lang: 'en' };
try {
  const saved = typeof localStorage !== 'undefined' && localStorage.getItem('wx_lang');
  if (saved) I18N.lang = saved;
  else if (typeof navigator !== 'undefined' && /^zh/i.test(navigator.language || '')) I18N.lang = 'zh';
} catch (e) { /* storage blocked: keep default */ }

export const L = (en, zh) => ({ en, zh });
export const tr = (t) => (t == null ? '' : typeof t === 'string' ? t : (t[I18N.lang] ?? t.en));
export const fmt = (t, vars = {}) => tr(t).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? tr(vars[k]) : m));
export function setLang(l) {
  I18N.lang = l;
  try { localStorage.setItem('wx_lang', l); } catch (e) { /* ignore */ }
}
