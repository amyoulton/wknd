import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-adventure: trip cards with image, serif title, description and a
 * "Book now" CTA (Figma WKND 2.0 "adventures-grid"). Authoring: one row per
 * card, an image cell and a text cell.
 * @param {Element} block The cards-adventure block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-adventure-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-adventure-card';
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-adventure-card-image';
      else if (div.textContent.trim() === '' && !div.querySelector('picture')) div.remove();
      else div.className = 'cards-adventure-card-body';
    });
    if (li.children.length) ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }])));
  block.replaceChildren(ul);
}
