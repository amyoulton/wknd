import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-featured-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-featured-row');
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      const hasText = col.textContent.trim().length > 0;
      if (pic && !hasText) {
        col.classList.add('columns-featured-img-col');
      } else {
        col.classList.add('columns-featured-content');
        // first short paragraph before the heading is the eyebrow label
        const heading = col.querySelector('h1, h2, h3, h4, h5, h6');
        const first = col.firstElementChild;
        if (heading && first && first !== heading && first.tagName === 'P'
          && !first.querySelector('a, picture')) {
          first.classList.add('columns-featured-eyebrow');
        }
      }
    });
  });

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '1200' }]));
  });
}
