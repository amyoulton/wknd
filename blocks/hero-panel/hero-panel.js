import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  const rows = [...block.children];
  let image;
  let content;

  rows.forEach((row) => {
    const cell = row.firstElementChild || row;
    const hasPicture = cell.querySelector('picture');
    const hasText = cell.textContent.trim().length > 0;
    if (hasPicture && !hasText && !image) {
      image = cell;
    } else if (hasText) {
      if (!content) {
        content = cell;
      } else {
        while (cell.firstChild) content.append(cell.firstChild);
      }
      // a picture mixed into a text cell becomes the image when none was authored
      const pic = content.querySelector('picture');
      if (pic && !image) {
        image = document.createElement('div');
        const parent = pic.parentElement;
        image.append(pic);
        if (parent !== content && parent.tagName === 'P' && !parent.textContent.trim()) parent.remove();
      }
    }
  });

  block.replaceChildren();
  if (image) {
    image.className = 'hero-panel-image';
    block.append(image);
  } else {
    block.classList.add('hero-panel-no-image');
  }
  if (content) {
    content.className = 'hero-panel-content';
    block.append(content);
  }

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const picture = createOptimizedPicture(img.src, img.alt, true, [{ width: '2000' }]);
    // keep the authored dimensions so the browser reserves the image's space before it
    // loads (createOptimizedPicture drops them, which shifted the content below on mobile)
    const optimized = picture.querySelector('img');
    ['width', 'height'].forEach((attr) => {
      const value = img.getAttribute(attr);
      if (value) optimized.setAttribute(attr, value);
    });
    img.closest('picture').replaceWith(picture);
  });
}
