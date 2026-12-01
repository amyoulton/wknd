/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tabs-card-grid.
 * Source: AEM Core tabs (.tabs.panelcontainer > .cmp-tabs) with
 *   ol.cmp-tabs__tablist > li.cmp-tabs__tab (labels) and sibling
 *   div.cmp-tabs__tabpanel panels, each holding an AEM image list
 *   (ul.cmp-image-list > li.cmp-image-list__item).
 * Target: 2 columns, one row per tab:
 *   [tab label] | [for each card: linked image <p>, linked title <p>, description <p>]
 */
export default function parse(element, { document }) {
  const cells = [];

  const tabs = [...element.querySelectorAll('ol.cmp-tabs__tablist > li.cmp-tabs__tab')];
  const panels = [...element.querySelectorAll('.cmp-tabs > .cmp-tabs__tabpanel')];

  // Pair a tab with its panel by id (`...-tab` -> `...-tabpanel`), else by index
  const findPanel = (tab, index) => {
    const id = tab.getAttribute('id') || '';
    if (id.endsWith('-tab')) {
      const panelId = `${id}panel`;
      const byId = panels.find((p) => p.getAttribute('id') === panelId);
      if (byId) return byId;
    }
    return panels[index] || null;
  };

  const buildCards = (panel) => {
    const content = [];
    if (!panel) return content;
    // only this panel's own items (closest panel must be this one)
    const items = [...panel.querySelectorAll('li.cmp-image-list__item')]
      .filter((li) => li.closest('.cmp-tabs__tabpanel') === panel);
    items.forEach((item) => {
      const img = item.querySelector('.cmp-image-list__item-image img');
      const titleEl = item.querySelector('.cmp-image-list__item-title');
      const titleLink = item.querySelector('a.cmp-image-list__item-title-link[href]');
      const imageLink = item.querySelector('a.cmp-image-list__item-image-link[href]');
      const descEl = item.querySelector('.cmp-image-list__item-description');
      const linkEl = titleLink || imageLink;
      const href = linkEl ? linkEl.getAttribute('href') : '';

      // Card starts at the image: linked image paragraph
      if (img) {
        const p = document.createElement('p');
        if (href) {
          const a = document.createElement('a');
          a.href = href;
          a.append(img);
          p.append(a);
        } else {
          p.append(img);
        }
        content.push(p);
      }

      // Linked title paragraph (rebuilt from text + href)
      const title = titleEl ? titleEl.textContent.trim() : '';
      if (title) {
        const p = document.createElement('p');
        if (href) {
          const a = document.createElement('a');
          a.href = href;
          a.textContent = title;
          p.append(a);
        } else {
          p.textContent = title;
        }
        content.push(p);
      }

      // Description paragraph
      const desc = descEl ? descEl.textContent.trim() : '';
      if (desc) {
        const p = document.createElement('p');
        p.textContent = desc;
        content.push(p);
      }
    });
    return content;
  };

  tabs.forEach((tab, index) => {
    const label = tab.textContent.trim();
    const content = buildCards(findPanel(tab, index));
    if (!label && !content.length) return;
    cells.push([label, content.length ? content : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-card-grid', cells });
  element.replaceWith(block);
}
