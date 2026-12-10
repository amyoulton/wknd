import { getMetadata } from './aem.js';

/** Market whose nav and footer live at the site root (/nav, /footer). */
const DEFAULT_PREFIX = '/us/en';

/**
 * Reads the market from the URL: /{country}/{language}/... (e.g. /gb/en, /de/de).
 * The /content prefix used by the local preview is ignored.
 * @param {string} [pathname]
 * @returns {{ prefix: string, lang: string } | null} null when the path has no market prefix
 */
export function getLocale(pathname = window.location.pathname) {
  const path = pathname.replace(/^\/content(?=\/)/, '');
  const match = path.match(/^\/([a-z]{2})\/([a-z]{2})(?=[/.]|$)/);
  if (!match) return null;
  const [, country, language] = match;
  return { prefix: `/${country}/${language}`, lang: `${language}-${country.toUpperCase()}` };
}

/**
 * Fetches a fragment, trying the local preview path (/content) first, then the site path.
 * @param {string} path fragment path without extension, e.g. /gb/en/nav
 * @returns {Promise<Response|null>}
 */
async function fetchPlain(path) {
  let resp = await fetch(`/content${path}.plain.html`);
  if (!resp.ok) resp = await fetch(`${path}.plain.html`);
  return resp.ok ? resp : null;
}

/**
 * Fetches the market's version of a site fragment (nav or footer).
 * Order: page metadata (e.g. "nav: /gb/en/nav"), then the market folder
 * (/gb/en/nav), then the site root (/nav). A market without its own
 * fragment therefore falls back to the default one.
 * @param {'nav'|'footer'} name
 * @returns {Promise<Response|null>}
 */
export async function fetchMarketFragment(name) {
  const candidates = [];
  const meta = getMetadata(name);
  if (meta) candidates.push(new URL(meta, window.location).pathname.replace(/(\.plain)?\.html$/, ''));
  const locale = getLocale();
  if (locale && locale.prefix !== DEFAULT_PREFIX) candidates.push(`${locale.prefix}/${name}`);
  candidates.push(`/${name}`);

  // try each candidate in order; stop at the first that exists
  return [...new Set(candidates)].reduce(
    (found, path) => found.then((resp) => resp || fetchPlain(path)),
    Promise.resolve(null),
  );
}
