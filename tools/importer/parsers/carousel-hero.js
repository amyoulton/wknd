/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-hero.
 * Source: AEM core carousel (.carousel.cmp-carousel--hero) of hero teasers.
 * Target: 2 columns, one row per slide: [image] | [h2 title, description, CTA].
 */
export default function parse(element, { document }) {
  const cells = [];

  const textToParagraphs = (container) => {
    const out = [];
    if (!container) return out;
    const paras = container.querySelectorAll('p');
    if (paras.length) {
      paras.forEach((p) => {
        if (p.textContent.trim()) out.push(p);
      });
    } else if (container.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = container.textContent.trim();
      out.push(p);
    }
    return out;
  };

  const items = element.querySelectorAll('.cmp-carousel__item');
  items.forEach((item) => {
    const img = item.querySelector('.cmp-teaser__image img, img');
    const titleEl = item.querySelector('.cmp-teaser__title');
    const descEl = item.querySelector('.cmp-teaser__description');
    const ctas = item.querySelectorAll('.cmp-teaser__action-container a[href]');

    const content = [];
    if (titleEl && titleEl.textContent.trim()) {
      const h2 = document.createElement('h2');
      h2.textContent = titleEl.textContent.trim();
      content.push(h2);
    }
    content.push(...textToParagraphs(descEl));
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

    if (!img && !content.length) return;
    // Image-only slides (e.g. cmp-carousel--mini): single image cell, no empty text cell
    if (img && !content.length) {
      cells.push([img]);
      return;
    }
    cells.push([img || '', content.length ? content : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-hero', cells });
  element.replaceWith(block);
}
