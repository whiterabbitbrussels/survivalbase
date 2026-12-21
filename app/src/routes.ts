import { BUNDLE_BY_ID, CAT_BY_ID, PRODUCT_BY_ID, PRODUCT_BY_SLUG } from './data';
import { currentLang, prefixFor, type Lang } from './i18n';

export type Route = { view: 'home' } | { view: 'cat'; id: string } | { view: 'product'; id: string } | { view: 'kit'; id: string };

/** "/fr/zone/water/" → zone page; old "#/zone/water" links and old "/product/water-6/" addresses still resolve. */
export function parseLocation(path: string, hash = ''): Route {
  const parts = path.split('/').filter(Boolean);
  if (parts[0] && parts[0] === currentLang()) parts.shift();
  const legacy = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [kind, id] = parts.length ? parts : legacy;
  if (kind === 'zone' && CAT_BY_ID[id]) return { view: 'cat', id };
  if (kind === 'kit' && BUNDLE_BY_ID[id]) return { view: 'kit', id };
  if (kind === 'product') {
    const p = PRODUCT_BY_SLUG[id] ?? PRODUCT_BY_ID[id];
    if (p) return { view: 'product', id: p.id };
  }
  return { view: 'home' };
}

export function hrefFor(r: Route, lang: Lang = currentLang()): string {
  const base = prefixFor(lang) + '/';
  if (r.view === 'home') return base;
  if (r.view === 'cat') return `${base}zone/${r.id}/`;
  if (r.view === 'kit') return `${base}kit/${r.id}/`;
  return `${base}product/${PRODUCT_BY_ID[r.id].slug}/`;
}
