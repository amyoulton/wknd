/**
 * Moves a cell's content into a target element. A cell holding a single
 * paragraph is unwrapped so the label/value text sits directly in dt/dd.
 * @param {Element} cell
 * @param {Element} target
 */
function moveContent(cell, target) {
  const kids = [...cell.children];
  const source = kids.length === 1 && kids[0].tagName === 'P' ? kids[0] : cell;
  target.append(...source.childNodes);
}

/**
 * Trip facts: each authored row is a label/value pair, rendered as a
 * description list (dl > div > dt + dd).
 * Rows with one cell render as a value with an empty label; cells after the
 * second are appended to the value; empty rows are dropped.
 * @param {Element} block
 */
export default function decorate(block) {
  const list = document.createElement('dl');
  list.className = 'table-trip-facts-list';

  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((cell) => cell.textContent.trim() || cell.querySelector('picture, img'));
    if (!cells.length) return;

    const [labelCell, ...valueCells] = cells.length === 1 ? [null, cells[0]] : cells;

    const item = document.createElement('div');
    item.className = 'table-trip-facts-item';

    const dt = document.createElement('dt');
    dt.className = 'table-trip-facts-label';
    if (labelCell) moveContent(labelCell, dt);

    const dd = document.createElement('dd');
    dd.className = 'table-trip-facts-value';
    valueCells.forEach((cell, i) => {
      if (i > 0) dd.append(' ');
      moveContent(cell, dd);
    });

    item.append(dt, dd);
    list.append(item);
  });

  block.replaceChildren(list);
}
