/**
 * Shared teaser-card markup helpers.
 *
 * Builds the same card markup that blocks/cards-article renders:
 *   ul > li.{prefix}-card > div.{prefix}-card-image + div.{prefix}-card-body
 * so blocks that show teaser grids (cards-article, tabs-card-grid panels)
 * can share styling. Blocks must not import each other's JS; import this instead.
 */

/**
 * True when an element is only an image (a picture/img, optionally wrapped
 * in a paragraph and/or link) with no text of its own.
 * @param {Element} el
 * @returns {boolean}
 */
export function isImageOnly(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
  const hasImage = el.matches('picture, img') || !!el.querySelector('picture, img');
  return hasImage && el.textContent.trim().length === 0;
}

/**
 * Groups a flat run of authored elements into cards. A new card starts at
 * every image-only element; elements before the first image form a text-only
 * card. Empty elements are dropped.
 * @param {Element[]} elements
 * @returns {{ image: Element[], body: Element[] }[]}
 */
export function groupCards(elements) {
  const cards = [];
  let current = null;
  elements.forEach((el) => {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
    if (isImageOnly(el)) {
      // a second image directly after an image (no body yet) starts a new card
      current = { image: [el], body: [] };
      cards.push(current);
      return;
    }
    if (!el.textContent.trim() && !el.querySelector('picture, img')) return;
    if (!current) {
      current = { image: [], body: [] };
      cards.push(current);
    }
    current.body.push(el);
  });
  return cards;
}

/**
 * Builds the card list element.
 * @param {{ image: Element[], body: Element[] }[]} cards
 * @param {string} [prefix='cards-article'] class prefix for card markup
 * @returns {HTMLUListElement}
 */
export function buildCardList(cards, prefix = 'cards-article') {
  const ul = document.createElement('ul');
  ul.className = `${prefix}-list`;
  cards.forEach(({ image, body }) => {
    if (!image.length && !body.length) return;
    const li = document.createElement('li');
    li.className = `${prefix}-card`;
    if (image.length) {
      const imageDiv = document.createElement('div');
      imageDiv.className = `${prefix}-card-image`;
      imageDiv.append(...image);
      li.append(imageDiv);
    }
    if (body.length) {
      const bodyDiv = document.createElement('div');
      bodyDiv.className = `${prefix}-card-body`;
      bodyDiv.append(...body);
      li.append(bodyDiv);
    }
    ul.append(li);
  });
  return ul;
}
