/* eslint-disable */
/* global WebImporter */

/**
 * Parser for table-trip-facts.
 * Source: AEM content fragment (.contentfragment.cmp-contentfragment--elements)
 *   with dl.cmp-contentfragment__elements > div.cmp-contentfragment__element > dt + dd.
 * Target: 2 columns, one row per fact: [label] | [value].
 * The hidden fragment title (h3.cmp-contentfragment__title) is dropped.
 */
export default function parse(element, { document }) {
  const cells = [];

  const clean = (text) => (text || '').replace(/\s+/g, ' ').trim();

  const facts = element.querySelectorAll('.cmp-contentfragment__elements .cmp-contentfragment__element');
  facts.forEach((fact) => {
    const label = clean(fact.querySelector('.cmp-contentfragment__element-title, dt')?.textContent);
    const value = clean(fact.querySelector('.cmp-contentfragment__element-value, dd')?.textContent);
    if (!label && !value) return;
    cells.push([label, value]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'table-trip-facts', cells });
  element.replaceWith(block);
}
