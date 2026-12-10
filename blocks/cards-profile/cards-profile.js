import { createOptimizedPicture } from '../../scripts/aem.js';

/* simple 24x24 glyphs, drawn with currentColor so the design step can recolour them */
const ICONS = {
  facebook: '<path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z"/>',
  twitter: '<path d="M22 5.9c-.7.3-1.5.5-2.4.6.9-.5 1.5-1.3 1.8-2.3-.8.5-1.7.8-2.6 1a4.1 4.1 0 0 0-7 3.7A11.6 11.6 0 0 1 3.4 4.6a4.1 4.1 0 0 0 1.3 5.5c-.7 0-1.3-.2-1.9-.5 0 2 1.4 3.7 3.3 4.1-.6.2-1.2.2-1.9.1a4.1 4.1 0 0 0 3.8 2.8A8.2 8.2 0 0 1 2 18.3 11.6 11.6 0 0 0 8.3 20c7.5 0 11.7-6.2 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.1z"/>',
  instagram: '<path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21.9 8.2c-.1-1.6-.4-3-1.6-4.2-1.2-1.2-2.6-1.5-4.2-1.6-1.6-.1-6.7-.1-8.3 0-1.6.1-3 .4-4.2 1.6S2.1 6.6 2 8.2c-.1 1.6-.1 6.7 0 8.3.1 1.6.4 3 1.6 4.2 1.2 1.2 2.6 1.5 4.2 1.6 1.6.1 6.7.1 8.3 0 1.6-.1 3-.4 4.2-1.6 1.2-1.2 1.5-2.6 1.6-4.2.1-1.6.1-6.7 0-8.3zm-2.1 10.1a3.3 3.3 0 0 1-1.9 1.9c-1.3.5-4.4.4-5.9.4s-4.6.1-5.9-.4a3.3 3.3 0 0 1-1.9-1.9c-.5-1.3-.4-4.4-.4-5.9s-.1-4.6.4-5.9a3.3 3.3 0 0 1 1.9-1.9c1.3-.5 4.4-.4 5.9-.4s4.6-.1 5.9.4a3.3 3.3 0 0 1 1.9 1.9c.5 1.3.4 4.4.4 5.9s.1 4.6-.4 5.9z"/>',
};

function getNetwork(link) {
  const text = `${link.textContent} ${link.getAttribute('href') || ''}`.toLowerCase();
  if (text.includes('facebook')) return 'facebook';
  if (text.includes('twitter') || /(^|[/.])x\.com/.test(text)) return 'twitter';
  if (text.includes('instagram') || text.includes('insta')) return 'instagram';
  return '';
}

/* a paragraph (or list) holding nothing but links is the social link group */
function isLinkGroup(el) {
  if (!el.matches('p, ul, ol')) return false;
  const links = el.querySelectorAll('a');
  if (!links.length) return false;
  const linkText = [...links].map((a) => a.textContent).join('').replace(/\s/g, '');
  return linkText === el.textContent.replace(/\s/g, '');
}

function buildSocial(links) {
  const ul = document.createElement('ul');
  ul.className = 'cards-profile-social';
  links.forEach((link) => {
    const li = document.createElement('li');
    const network = getNetwork(link);
    const label = link.textContent.trim();
    if (network) {
      link.classList.add('cards-profile-social-link', `cards-profile-social-${network}`);
      // the authored text stays in the link (visually hidden) as its accessible name
      const text = document.createElement('span');
      text.className = 'cards-profile-social-label';
      text.textContent = label || network;
      link.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="currentColor">${ICONS[network]}</svg>`;
      link.append(text);
    } else {
      link.classList.add('cards-profile-social-link', 'cards-profile-social-text');
    }
    li.append(link);
    ul.append(li);
  });
  return ul;
}

function optimizePicture(img, alt) {
  const picture = img.closest('picture');
  if (!picture) return;
  if (!img.getAttribute('alt') && alt) img.setAttribute('alt', alt);
  const url = new URL(img.src, window.location.href);
  if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
  const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '400' }]);
  // keep the authored dimensions so the image reserves its space before it loads
  const newImg = optimized.querySelector('img');
  ['width', 'height'].forEach((attr) => {
    const value = img.getAttribute(attr);
    if (value) newImg.setAttribute(attr, value);
  });
  picture.replaceWith(optimized);
}

function buildCard(row) {
  const li = document.createElement('li');
  li.className = 'cards-profile-card';

  const cells = [...row.children];
  const image = document.createElement('div');
  image.className = 'cards-profile-image';
  const body = document.createElement('div');
  body.className = 'cards-profile-body';

  cells.forEach((cell) => {
    const hasText = cell.textContent.trim().length > 0;
    if (!hasText && cell.querySelector('picture, img')) {
      if (!image.firstElementChild) image.append(...cell.childNodes);
    } else {
      body.append(...cell.childNodes);
    }
  });

  // a portrait authored inside the text cell still becomes the card image
  if (!image.firstElementChild) {
    const pic = body.querySelector('picture') || body.querySelector('img');
    if (pic) {
      const parent = pic.parentElement;
      image.append(pic);
      if (parent !== body && parent.matches('p') && !parent.textContent.trim()) parent.remove();
    }
  }

  // group social links (keeping authored order) into a list
  const groups = [...body.children].filter(isLinkGroup);
  const links = groups.flatMap((group) => [...group.querySelectorAll('a')]);
  if (links.length) {
    const social = buildSocial(links);
    groups[0].replaceWith(social);
    groups.slice(1).forEach((group) => group.remove());
  }

  const name = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (name) name.classList.add('cards-profile-name');
  [...body.querySelectorAll('p')].forEach((p) => {
    if (p.textContent.trim()) p.classList.add('cards-profile-role');
    else if (!p.querySelector('picture, img')) p.remove();
  });

  const img = image.querySelector('img');
  if (img) {
    optimizePicture(img, name ? name.textContent.trim() : '');
    li.append(image);
  } else {
    li.classList.add('cards-profile-no-image');
  }
  if (body.children.length) li.append(body);
  return li;
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-profile-list';
  [...block.children].forEach((row) => {
    if (!row.textContent.trim() && !row.querySelector('picture, img')) return;
    ul.append(buildCard(row));
  });
  block.replaceChildren(ul);
}
