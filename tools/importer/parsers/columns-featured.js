/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-featured.
 * Source: AEM featured teaser (.teaser.cmp-teaser--featured).
 * Target: 2 columns, 1 row: [image] | [eyebrow p, h2 title, description, CTA].
 */
export default function parse(element, { document }) {
  const cells = [];

  const img = element.querySelector('.cmp-teaser__image img');
  const pretitle = element.querySelector('.cmp-teaser__pretitle');
  const titleEl = element.querySelector('.cmp-teaser__title');
  const descEl = element.querySelector('.cmp-teaser__description');
  const ctas = element.querySelectorAll('.cmp-teaser__action-container a[href]');

  const content = [];
  if (pretitle && pretitle.textContent.trim()) {
    const p = document.createElement('p');
    p.textContent = pretitle.textContent.trim();
    content.push(p);
  }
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

  cells.push([img || '', content.length ? content : '']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-featured', cells });
  element.replaceWith(block);
}
