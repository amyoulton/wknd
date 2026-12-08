import { getMetadata } from '../../scripts/aem.js';

/**
 * Fetches the footer fragment: the page's "footer" metadata path when set
 * (e.g. /fragments/wknd-2/footer), otherwise /footer. Tries /content first
 * (local preview), then the site root (DA/EDS). Markup is normalised so local and
 * published render the same: DA wraps list-item content in <p> (unwrapped here)
 * and relative media paths are resolved against the fragment URL.
 * @returns {Promise<HTMLElement|null>} container holding the fragment sections
 */
async function fetchFragment() {
  const meta = getMetadata('footer');
  const path = meta
    ? new URL(meta, window.location).pathname.replace(/(\.plain)?\.html$/, '')
    : '/footer';
  let resp = await fetch(`/content${path}.plain.html`);
  if (!resp.ok) resp = await fetch(`${path}.plain.html`);
  if (!resp.ok) return null;
  const container = document.createElement('div');
  container.innerHTML = await resp.text();
  container.querySelectorAll('li > p').forEach((p) => p.replaceWith(...p.childNodes));
  const isRelative = (url) => url && !/^(https?:|data:|\/)/.test(url);
  container.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (isRelative(src)) img.src = new URL(src, resp.url).href;
  });
  container.querySelectorAll('source[srcset]').forEach((source) => {
    const srcset = source.getAttribute('srcset').split(',').map((candidate) => {
      const [url, ...descriptor] = candidate.trim().split(/\s+/);
      return [isRelative(url) ? new URL(url, resp.url).href : url, ...descriptor].join(' ');
    });
    source.setAttribute('srcset', srcset.join(', '));
  });
  return container;
}

/**
 * Normalises a path for active-link comparison (drops /content prefix, .html, trailing /).
 * @param {string} pathname
 * @returns {string}
 */
function normalisePath(pathname) {
  return pathname.replace(/^\/content(?=\/)/, '').replace(/\.html$/, '').replace(/\/$/, '') || '/';
}

/**
 * Classifies a fragment section by its content so authors can reorder or omit sections.
 * A list of text links is the nav; a second one is the social links.
 * A list that comes with a paragraph (copyright + legal links) is legal text.
 * @param {Element} section top-level fragment section
 * @param {boolean} hasNav whether a nav section was already found
 * @returns {'brand'|'nav'|'social'|'legal'}
 */
function classifySection(section, hasNav) {
  const links = [...section.querySelectorAll('a')];
  const imageLinks = links.filter((a) => a.querySelector('img'));
  const hasList = !!section.querySelector('ul, ol');
  const hasParagraph = [...section.children].some((el) => el.tagName === 'P');
  if (hasList && imageLinks.length && imageLinks.length === links.length) return 'social';
  if (!hasList && section.querySelector('img') && links.length <= 1
    && !section.textContent.trim()) return 'brand';
  if (hasList && !imageLinks.length && !hasParagraph) return hasNav ? 'social' : 'nav';
  return 'legal';
}

/**
 * Decorates a link list: marks parents of nested lists and links to the current
 * page (aria-current="page") or one of its ancestors (aria-current="true").
 * @param {Element} list
 */
function decorateLinkList(list) {
  list.querySelectorAll('li').forEach((li) => {
    if (li.querySelector(':scope > ul, :scope > ol')) li.classList.add('footer-nav-parent');
  });
  const current = normalisePath(window.location.pathname);
  list.querySelectorAll('a[href]').forEach((a) => {
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin || url.hash) return;
    const path = normalisePath(url.pathname);
    if (path === current) a.setAttribute('aria-current', 'page');
    else if (path !== '/' && current.startsWith(`${path}/`)) a.setAttribute('aria-current', 'true');
  });
}

/**
 * Decorates icon-only links: accessible name from title or image alt.
 * @param {Element} section
 */
function decorateIconLinks(section) {
  section.querySelectorAll('a').forEach((a) => {
    const img = a.querySelector('img');
    if (!img) return; // text social links need no extra decoration
    const name = a.getAttribute('title') || (img && img.getAttribute('alt'));
    if (name) a.setAttribute('aria-label', name);
    a.classList.add('footer-icon-link');
  });
}

/**
 * Builds a wrapper element with a class, moving the section's children into it.
 * @param {string} tag
 * @param {string} className
 * @param {Element} [section]
 * @returns {Element}
 */
function buildRegion(tag, className, section) {
  const region = document.createElement(tag);
  region.className = className;
  if (section) region.append(...section.childNodes);
  return region;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFragment();
  block.textContent = '';
  if (!fragment) return;

  const container = buildRegion('div', 'footer-container');
  const top = buildRegion('div', 'footer-top');
  const legal = [];

  [...fragment.children].forEach((section) => {
    const type = classifySection(section, !!top.querySelector('.footer-nav'));
    if (type === 'nav') {
      const nav = buildRegion('nav', 'footer-nav', section);
      nav.setAttribute('aria-label', 'Footer navigation');
      nav.querySelectorAll(':scope > ul, :scope > ol').forEach(decorateLinkList);
      top.append(nav);
    } else if (type === 'social') {
      decorateIconLinks(section);
      const social = buildRegion('div', 'footer-social', section);
      social.querySelectorAll(':scope > ul, :scope > ol').forEach((list) => list.classList.add('footer-social-list'));
      social.querySelectorAll(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6')
        .forEach((heading) => heading.classList.add('footer-social-title'));
      top.append(social);
    } else if (type === 'brand') {
      top.append(buildRegion('div', 'footer-brand', section));
    } else {
      const region = buildRegion('div', 'footer-legal', section);
      region.querySelectorAll('ul, ol').forEach((list) => list.classList.add('footer-legal-links'));
      legal.push(region);
    }
  });

  if (top.children.length) container.append(top);
  container.append(...legal);
  block.append(container);
}
