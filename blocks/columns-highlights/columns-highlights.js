/**
 * columns-highlights: row of short text highlights, each with a yellow rule
 * (Figma WKND 2.0 "why-wknd"). Authoring: one row, one cell per highlight
 * (heading + paragraph). Extra rows are laid out the same way.
 * @param {Element} block The columns-highlights block element
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-highlights-row');
    [...row.children].forEach((cell) => {
      if (cell.textContent.trim() === '' && !cell.querySelector('picture')) {
        cell.remove();
        return;
      }
      cell.classList.add('columns-highlights-item');
    });
  });
}
