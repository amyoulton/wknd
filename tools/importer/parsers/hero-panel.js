/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-panel.
 * Source: AEM hero teaser (.teaser.cmp-teaser--hero), with or without
 *   .cmp-teaser--imagebottom. Home page instance has a plain-text description
 *   and a CTA; adventures listing instance has a <p>-wrapped description and no CTA.
 * Target: 1 column, 2 rows: [image] / [h2 title, description, CTA (optional)].
 */
export default function parse(element, { document }) {
  const cells = [];

  const img = element.querySelector('.cmp-teaser__image img');
  const titleEl = element.querySelector('.cmp-teaser__title');
  const descEl = element.querySelector('.cmp-teaser__description');
  const ctas = element.querySelectorAll('.cmp-teaser__action-container a[href]');

  const content = [];
  if (titleEl && titleEl.textContent.trim()) {
    const h2 = document.createElement('h2');
    h2.textContent = titleEl.textContent.trim();
    content.push(h2);
  }
  if (descEl) {
    const paras = descEl.querySelectorAll('p');
    if (paras.length) {
      paras.forEach((p) => { if (p.textContent.trim()) content.push(p); });
    } else if (descEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = descEl.textContent.trim();
      content.push(p);
    }
  }
  ctas.forEach((a) => {
    const p = document.createElement('p');
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = a.textContent.trim();
    // bold link = primary button in EDS authoring
    const strong = document.createElement('strong');
    strong.append(link);
    p.append(strong);
    content.push(p);
  });

  // Row 2: background image (optional, keep row for fixed structure)
  cells.push([img || '']);
  // Row 3: text content
  cells.push([content.length ? content : '']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-panel', cells });
  element.replaceWith(block);
}
