/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-article.
 * Source: AEM image list (.image-list.list > ul.cmp-image-list > li.cmp-image-list__item).
 * Target: 2 columns, one row per card: [linked image] | [linked title, description].
 */
export default function parse(element, { document }) {
  const cells = [];

  const items = element.querySelectorAll('li.cmp-image-list__item');
  items.forEach((item) => {
    const img = item.querySelector('.cmp-image-list__item-image img');
    const titleEl = item.querySelector('.cmp-image-list__item-title');
    const titleLink = item.querySelector('a.cmp-image-list__item-title-link[href]');
    const imageLink = item.querySelector('a.cmp-image-list__item-image-link[href]');
    const descEl = item.querySelector('.cmp-image-list__item-description');
    const href = (titleLink || imageLink) ? (titleLink || imageLink).getAttribute('href') : '';

    // Image cell: image, linked to the article when a link exists
    let imageCell = '';
    if (img) {
      if (href) {
        const a = document.createElement('a');
        a.href = href;
        a.append(img);
        imageCell = a;
      } else {
        imageCell = img;
      }
    }

    // Body cell: linked title (rebuilt from text + href), description
    const body = [];
    const title = titleEl ? titleEl.textContent.trim() : '';
    if (title) {
      const p = document.createElement('p');
      if (href) {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = title;
        p.append(a);
      } else {
        p.textContent = title;
      }
      body.push(p);
    }
    if (descEl && descEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = descEl.textContent.trim();
      body.push(p);
    }

    if (!imageCell && !body.length) return;
    cells.push([imageCell, body.length ? body : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-article', cells });
  element.replaceWith(block);
}
