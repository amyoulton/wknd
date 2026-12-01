// desktop layout starts at 900px (mobile-first; smaller widths use the hamburger menu)
const isDesktop = window.matchMedia('(width >= 900px)');

// order of the top-level sections in nav.plain.html
const SECTION_NAMES = ['signin', 'locale', 'brand', 'sections', 'tools', 'signin-dialog'];

/**
 * Fetches the nav fragment. Tries /content first (local preview), then the
 * site root (DA/EDS). Relative image paths are resolved against the fragment URL.
 * @returns {Promise<HTMLElement|null>} container holding the fragment sections
 */
async function fetchNavFragment() {
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  const container = document.createElement('div');
  container.innerHTML = await resp.text();
  // DA/EDS wraps list-item text and images in <p>: unwrap so local and published markup match
  container.querySelectorAll('li > p').forEach((p) => p.replaceWith(...p.childNodes));
  container.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (!/^(https?:|data:|\/)/.test(src)) img.src = new URL(src, resp.url).href;
    img.loading = 'eager';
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
 * Returns true when the link points at the current page.
 * @param {HTMLAnchorElement} a
 * @returns {boolean}
 */
function isCurrentPage(a) {
  if (!a.href || a.origin !== window.location.origin) return false;
  return normalisePath(a.pathname) === normalisePath(window.location.pathname);
}

/**
 * Returns true when the current page is the link target or one of its descendants.
 * @param {HTMLAnchorElement} a
 * @returns {boolean}
 */
function isCurrentSection(a) {
  if (!a.href || a.origin !== window.location.origin) return false;
  const target = normalisePath(a.pathname);
  const current = normalisePath(window.location.pathname);
  return current === target || current.startsWith(`${target}/`);
}

/**
 * Wraps loose text nodes of an element in a span with the given class.
 * @param {Element} el
 * @param {string} className
 */
function wrapText(el, className) {
  const text = [...el.childNodes]
    .filter((n) => n.nodeType === Node.TEXT_NODE)
    .map((n) => {
      const value = n.textContent;
      n.remove();
      return value;
    })
    .join(' ')
    .trim();
  if (!text) return null;
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  el.append(span);
  return span;
}

function closeLocale(nav) {
  const toggle = nav.querySelector('.nav-locale-toggle');
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
}

function closeSignIn(block) {
  const modal = block.querySelector('.nav-signin-modal');
  if (modal) modal.setAttribute('aria-hidden', 'true');
  const trigger = block.querySelector('.nav-signin a');
  if (trigger) trigger.setAttribute('aria-expanded', 'false');
}

/**
 * Toggles the mobile drawer. The page is pushed sideways while it is open,
 * so horizontal overflow is hidden (vertical scrolling stays enabled, as on the source).
 * @param {Element} nav
 * @param {boolean} [force]
 */
function toggleMenu(nav, force) {
  const expanded = force !== undefined ? !force : nav.getAttribute('aria-expanded') === 'true';
  nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  const button = nav.querySelector('.nav-hamburger button');
  if (button) {
    button.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
    button.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  }
  document.body.style.overflowX = !expanded && !isDesktop.matches ? 'hidden' : '';
  if (!expanded) closeLocale(nav);
}

/**
 * Closes the mobile drawer if it is open (e.g. before opening another header panel).
 * @param {Element} nav
 */
function closeMenu(nav) {
  if (nav && !isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') toggleMenu(nav, false);
}

/**
 * Builds the locale selector (toggle + dropdown) from the locale section.
 * @param {Element} section
 */
function decorateLocale(section) {
  const current = section.querySelector(':scope > p');
  const list = section.querySelector(':scope > ul');
  if (!current && !list) return;

  const toggle = document.createElement('a');
  toggle.href = '#nav-locale-panel';
  toggle.setAttribute('role', 'button');
  toggle.className = 'nav-locale-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-haspopup', 'true');
  if (current) {
    const flag = current.querySelector('img');
    if (flag) {
      flag.alt = '';
      flag.className = 'nav-locale-flag';
      toggle.append(flag);
    }
    const label = document.createElement('span');
    label.className = 'nav-locale-label';
    label.textContent = current.textContent.trim();
    toggle.append(label);
    toggle.setAttribute('aria-label', `Language: ${label.textContent}`);
    current.remove();
  }
  section.prepend(toggle);

  if (list) {
    list.className = 'nav-locale-panel';
    list.id = 'nav-locale-panel';
    toggle.setAttribute('aria-controls', list.id);
    list.querySelectorAll(':scope > li').forEach((country) => {
      country.className = 'nav-locale-country';
      const flag = country.querySelector(':scope > img, :scope > picture > img');
      if (flag) flag.className = 'nav-locale-flag';
      const name = wrapText(country, 'nav-locale-country-name');
      const langs = country.querySelector(':scope > ul');
      if (langs) {
        langs.className = 'nav-locale-languages';
        if (name) country.insertBefore(name, langs);
        langs.querySelectorAll('a').forEach((a) => {
          if (isCurrentSection(a)) a.setAttribute('aria-current', 'true');
        });
      }
    });
  }

  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    closeMenu(toggle.closest('nav'));
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
  });
}

/**
 * Builds the sign-in modal (form controls are created here; copy comes from the fragment).
 * @param {Element} section fragment section holding the modal copy
 * @returns {HTMLElement}
 */
function buildSignInModal(section) {
  const modal = document.createElement('div');
  modal.className = 'nav-signin-modal';
  modal.setAttribute('aria-hidden', 'true');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  const box = document.createElement('div');
  box.className = 'nav-signin-box';
  modal.append(box);

  const title = section.querySelector('h1, h2');
  if (title) {
    title.className = 'nav-signin-title';
    title.id = 'nav-signin-title';
    modal.setAttribute('aria-labelledby', title.id);
    box.append(title);
  }
  const subtitle = section.querySelector('h3, h4');
  if (subtitle) {
    subtitle.className = 'nav-signin-subtitle';
    box.append(subtitle);
  }

  const form = document.createElement('form');
  form.className = 'nav-signin-form';
  form.noValidate = true;
  const fields = [...section.querySelectorAll('ul > li')].map((li) => li.textContent.trim());
  fields.forEach((label, i) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'nav-signin-field';
    const input = document.createElement('input');
    input.type = /pass/i.test(label) ? 'password' : 'text';
    input.name = input.type === 'password' ? 'password' : `field-${i}`;
    input.autocomplete = input.type === 'password' ? 'current-password' : 'username';
    input.placeholder = label;
    input.setAttribute('aria-label', label);
    wrapper.append(input);
    form.append(wrapper);
  });

  const paragraphs = [...section.querySelectorAll(':scope > p')];
  const linkPara = paragraphs.find((p) => p.querySelector('a'));
  if (linkPara) {
    linkPara.className = 'nav-signin-forgot';
    form.append(linkPara);
  }
  const buttonPara = paragraphs.find((p) => p !== linkPara);
  if (buttonPara) {
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'nav-signin-submit';
    submit.textContent = buttonPara.textContent.trim();
    form.append(submit);
  }
  form.append(document.createElement('hr'));
  // no authentication backend on EDS: keep the user on the page
  form.addEventListener('submit', (e) => e.preventDefault());
  box.append(form);
  return modal;
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNavFragment();
  block.textContent = '';
  if (!fragment) return;

  const sections = {};
  [...fragment.children].forEach((section, i) => {
    const name = SECTION_NAMES[i];
    if (name) {
      section.className = `nav-${name}`;
      sections[name] = section;
    }
  });

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main navigation');
  nav.setAttribute('aria-expanded', 'false');

  // utility bar: sign in + locale selector
  const utility = document.createElement('div');
  utility.className = 'nav-utility';
  const utilityInner = document.createElement('div');
  utilityInner.className = 'nav-utility-inner';
  utility.append(utilityInner);
  if (sections.signin) utilityInner.append(sections.signin);
  if (sections.locale) {
    decorateLocale(sections.locale);
    utilityInner.append(sections.locale);
  }

  // main bar: hamburger, brand, sections, tools
  const main = document.createElement('div');
  main.className = 'nav-main';
  const mainInner = document.createElement('div');
  mainInner.className = 'nav-main-inner';
  main.append(mainInner);

  const hamburger = document.createElement('div');
  hamburger.className = 'nav-hamburger';
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-expanded="false" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.querySelector('button').addEventListener('click', () => toggleMenu(nav));
  mainInner.append(hamburger);

  if (sections.brand) {
    const brandLink = sections.brand.querySelector('a');
    if (brandLink) {
      brandLink.className = 'nav-brand-link';
      brandLink.setAttribute('aria-label', brandLink.querySelector('img')?.alt || 'Home');
    }
    mainInner.append(sections.brand);
  }
  if (sections.sections) {
    const list = sections.sections.querySelector(':scope > ul');
    if (list) {
      // an item with a nested list is a parent (hidden on desktop); its children are the sections
      list.querySelectorAll(':scope > li').forEach((li) => {
        if (li.querySelector(':scope > ul')) li.querySelector(':scope > a')?.classList.add('nav-sections-root');
      });
      const links = list.querySelectorAll('li li > a');
      (links.length ? links : list.querySelectorAll(':scope > li > a')).forEach((a) => {
        if (isCurrentSection(a)) {
          a.parentElement.classList.add('active');
          if (isCurrentPage(a)) a.setAttribute('aria-current', 'page');
        }
      });
      const sectionsNav = document.createElement('nav');
      sectionsNav.setAttribute('aria-label', 'Site sections');
      sectionsNav.append(list);
      sections.sections.append(sectionsNav);
    }
    mainInner.append(sections.sections);
  }
  if (sections.tools) {
    sections.tools.querySelectorAll('a').forEach((a) => {
      const img = a.querySelector('img');
      if (img) {
        a.classList.add('nav-tools-icon');
        a.setAttribute('aria-label', img.alt || a.textContent.trim());
      }
    });
    mainInner.append(sections.tools);
  }

  nav.append(utility, main);

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);

  // sign-in modal
  const signInTrigger = sections.signin?.querySelector('a[href="#sign-in"]') || sections.signin?.querySelector('a');
  if (sections['signin-dialog']) {
    const modal = buildSignInModal(sections['signin-dialog']);
    block.append(modal);
    if (signInTrigger) {
      signInTrigger.setAttribute('aria-haspopup', 'dialog');
      signInTrigger.setAttribute('aria-expanded', 'false');
      signInTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeMenu(nav);
        closeLocale(nav);
        const open = modal.getAttribute('aria-hidden') === 'false';
        modal.setAttribute('aria-hidden', open ? 'true' : 'false');
        signInTrigger.setAttribute('aria-expanded', open ? 'false' : 'true');
        if (!open) modal.querySelector('input')?.focus({ preventScroll: true });
      });
    }
  }

  // close panels on outside click / Escape
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-locale')) closeLocale(nav);
    if (!e.target.closest('.nav-signin-box') && e.target !== signInTrigger) closeSignIn(block);
    // mobile drawer: a click anywhere outside the drawer and the hamburger closes it
    if (!e.target.closest('.nav-sections, .nav-hamburger')) closeMenu(nav);
  });
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    closeLocale(nav);
    closeSignIn(block);
    closeMenu(nav);
  });

  // condensed header after scrolling
  const onScroll = () => navWrapper.classList.toggle('nav-scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // reset menu state when crossing the desktop breakpoint
  isDesktop.addEventListener('change', () => {
    toggleMenu(nav, false);
    closeLocale(nav);
  });
}
