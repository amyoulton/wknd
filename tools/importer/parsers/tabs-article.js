/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tabs-article.
 * Source: AEM Core tabs (.tabs.panelcontainer > .cmp-tabs) with
 *   ol.cmp-tabs__tablist > li.cmp-tabs__tab (labels) and div.cmp-tabs__tabpanel
 *   panels, each holding a content fragment (article.cmp-contentfragment with
 *   .cmp-contentfragment__elements wrapping headings, images, paragraphs, lists).
 * Target: 2 columns, one row per tab: [tab label] | [panel article content].
 * Hidden fragment titles (h3.cmp-contentfragment__title) are dropped; inactive
 * (hidden) panels are included in full, images too.
 */
export default function parse(element, { document }) {
  const cells = [];

  const tabs = [...element.querySelectorAll('ol.cmp-tabs__tablist > li.cmp-tabs__tab')];
  const panels = [...element.querySelectorAll('.cmp-tabs__tabpanel')];

  // Pair a tab with its panel by id (`...-tab` -> `...-tabpanel`), else by index
  const findPanel = (tab, index) => {
    const id = tab.getAttribute('id') || '';
    if (id.endsWith('-tab')) {
      const byId = panels.find((p) => p.getAttribute('id') === `${id}panel`);
      if (byId) return byId;
    }
    return panels[index] || null;
  };

  const CONTENT = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'UL', 'OL', 'TABLE', 'BLOCKQUOTE', 'PICTURE', 'IMG']);

  // Collect authored content nodes in document order, flattening AEM grid wrappers
  const collect = (root, panel, out) => {
    [...root.children].forEach((child) => {
      if (child.classList.contains('cmp-tabs__tabpanel') && child !== panel) return;
      if (child.classList.contains('cmp-contentfragment__title')) return;
      if (CONTENT.has(child.tagName)) {
        if (child.tagName === 'IMG' || child.tagName === 'PICTURE') {
          out.push(child);
        } else if (child.textContent.trim() || child.querySelector('img, picture')) {
          out.push(child);
        }
        return;
      }
      collect(child, panel, out);
    });
  };

  tabs.forEach((tab, index) => {
    const label = tab.textContent.replace(/\s+/g, ' ').trim();
    const panel = findPanel(tab, index);
    const content = [];
    if (panel) {
      const root = panel.querySelector('.cmp-contentfragment__elements') || panel;
      if (root.closest('.cmp-tabs__tabpanel') === panel) {
        collect(root, panel, content);
      } else {
        collect(panel, panel, content);
      }
    }
    if (!label && !content.length) return;
    cells.push([label, content.length ? content : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-article', cells });
  element.replaceWith(block);
}
