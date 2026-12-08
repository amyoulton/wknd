/**
 * columns-media: text column beside a single image (Figma WKND 2.0 "why-winter").
 * Authoring: one row, one text cell and one image cell, in either order.
 * @param {Element} block The columns-media block element
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-media-row');
    [...row.children].forEach((cell) => {
      const pic = cell.querySelector('picture');
      const onlyPicture = pic && cell.textContent.trim() === '';
      cell.classList.add(onlyPicture ? 'columns-media-img-col' : 'columns-media-text-col');
    });
  });
}
