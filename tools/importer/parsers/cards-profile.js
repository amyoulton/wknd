/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-profile.
 * Source: one AEM experience fragment per person
 * (section.cmp-experience-fragment--contributor), as consecutive siblings of the page grid,
 * each run preceded by a .title.cmp-title--underline H2 and a .text intro.
 * The instance selector matches every card separately; this parser groups each run of
 * consecutive card siblings into ONE block: the first card of the run is replaced with the
 * block, the other cards of the run are removed. Calls for an already consumed card do nothing.
 * Target: 2 columns, one row per person: [portrait] | [H3 name, role <p>, social links <p>].
 * Block name: "Cards Profile" (circular portraits, as on the source) for every run.
 */
const CARD_CLASS = 'cmp-experience-fragment--contributor';
const CONSUMED = 'data-cards-profile-consumed';

function isCard(el) {
  return !!el && el.nodeType === 1 && el.classList.contains(CARD_CLASS);
}

/* first card of the run of consecutive card siblings containing `card` */
function runStart(card) {
  let start = card;
  while (isCard(start.previousElementSibling)) start = start.previousElementSibling;
  return start;
}

/* all cards of the run starting at `start`, in document order */
function runCards(start) {
  const cards = [];
  let el = start;
  while (isCard(el)) {
    cards.push(el);
    el = el.nextElementSibling;
  }
  return cards;
}

function buildRow(card, document) {
  const nameEl = card.querySelector('.title:not(.cmp-title--black) h3, h3');
  const name = nameEl ? nameEl.textContent.trim() : '';
  const roleEl = card.querySelector('h5');
  const role = roleEl ? roleEl.textContent.trim() : '';
  const img = card.querySelector('.cmp-image img, img');

  let imageCell = '';
  if (img && img.getAttribute('src')) {
    if (!img.getAttribute('alt') && name) img.setAttribute('alt', name);
    imageCell = img;
  }

  const body = [];
  if (name) {
    const h3 = document.createElement('h3');
    h3.textContent = name;
    body.push(h3);
  }
  if (role) {
    const p = document.createElement('p');
    p.textContent = role;
    body.push(p);
  }

  const links = [...card.querySelectorAll('.cmp-buildingblock--btn-list a[href], a.cmp-button[href]')]
    .filter((a, i, all) => all.indexOf(a) === i);
  const socialLinks = links.map((a) => {
    const textEl = a.querySelector('.cmp-button__text');
    const text = (textEl ? textEl.textContent : a.textContent).trim();
    if (!text) return null;
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = text;
    return link;
  }).filter(Boolean);
  if (socialLinks.length) {
    // <br> between links: html2md merges adjacent links that share an href (several cards use
    // the same "#name" or "#" href for all three) when only whitespace separates them
    const p = document.createElement('p');
    socialLinks.forEach((link, i) => {
      if (i) p.append(document.createElement('br'));
      p.append(link);
    });
    body.push(p);
  }

  if (!imageCell && !body.length) return null;
  return [imageCell, body.length ? body : ''];
}

export default function parse(element, { document }) {
  // already consumed by an earlier call (removed from the page or marked)
  if (!element || !element.parentElement || element.hasAttribute(CONSUMED)) return;

  const start = runStart(element);
  const cards = runCards(start);

  const cells = [];
  cards.forEach((card) => {
    const row = buildRow(card, document);
    if (row) cells.push(row);
  });

  cards.forEach((card) => card.setAttribute(CONSUMED, ''));
  if (!cells.length) return;

  // circular portraits for every run, as on the source
  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards Profile', cells });
  block.setAttribute(CONSUMED, '');
  start.replaceWith(block);
  cards.slice(1).forEach((card) => card.remove());
}
