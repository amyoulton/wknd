import { createOptimizedPicture, toClassName } from '../../scripts/aem.js';
import { groupCards, buildCardList } from '../../scripts/card-grid.js';

// card markup classes shared with blocks/cards-article
const CARD_PREFIX = 'cards-article';

let blockCount = 0;

/**
 * Wraps loose inline/text nodes of a cell into paragraphs so the cell
 * is a flat list of block-level elements.
 * @param {Element} cell
 * @returns {Element[]}
 */
function normalizeCell(cell) {
  const out = [];
  let para = null;
  [...cell.childNodes].forEach((node) => {
    const isBlockEl = node.nodeType === Node.ELEMENT_NODE
      && !node.matches('a, strong, em, b, i, span, br, code, sup, sub, u, s');
    if (isBlockEl) {
      para = null;
      out.push(node);
      return;
    }
    if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim() && !para) return;
    if (!para) {
      para = document.createElement('p');
      out.push(para);
    }
    para.append(node);
  });
  return out;
}

function selectTab(tablist, block, tab, focus = false) {
  tablist.querySelectorAll('[role=tab]').forEach((t) => {
    const selected = t === tab;
    t.setAttribute('aria-selected', selected);
    t.tabIndex = selected ? 0 : -1;
  });
  block.querySelectorAll(':scope > [role=tabpanel]').forEach((panel) => {
    panel.hidden = panel.id !== tab.getAttribute('aria-controls');
  });
  if (focus) tab.focus();
}

export default function decorate(block) {
  blockCount += 1;
  const blockId = `tabs-card-grid-${blockCount}`;

  const tablist = document.createElement('div');
  tablist.className = 'tabs-card-grid-list';
  tablist.setAttribute('role', 'tablist');

  const panels = [];
  const usedIds = new Set();

  [...block.children].forEach((row) => {
    const [labelCell, ...contentCells] = [...row.children];
    const label = labelCell ? labelCell.textContent.trim() : '';
    const content = contentCells.flatMap((cell) => normalizeCell(cell));
    if (!label && !content.length) return;

    const index = panels.length;
    let slug = toClassName(label) || `tab-${index + 1}`;
    while (usedIds.has(slug)) slug = `${slug}-${index + 1}`;
    usedIds.add(slug);
    const tabId = `${blockId}-tab-${slug}`;
    const panelId = `${blockId}-panel-${slug}`;

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tabs-card-grid-tab';
    tab.id = tabId;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panelId);
    tab.textContent = label || `Tab ${index + 1}`;
    tablist.append(tab);

    const panel = document.createElement('div');
    panel.className = 'tabs-card-grid-panel';
    panel.id = panelId;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabId);
    panel.tabIndex = 0;

    const cards = groupCards(content);
    if (cards.length) {
      const list = buildCardList(cards, CARD_PREFIX);
      list.classList.add('tabs-card-grid-cards');
      panel.append(list);
    }
    panels.push(panel);
  });

  panels.forEach((panel) => {
    panel.querySelectorAll('picture > img').forEach((img) => {
      const url = new URL(img.src, window.location.href);
      if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
      img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
    });
  });

  block.replaceChildren(tablist, ...panels);

  const tabs = [...tablist.querySelectorAll('[role=tab]')];
  if (!tabs.length) return;

  tablist.addEventListener('click', (e) => {
    const tab = e.target.closest('[role=tab]');
    if (tab) selectTab(tablist, block, tab);
  });

  tablist.addEventListener('keydown', (e) => {
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    let next;
    switch (e.key) {
      case 'ArrowRight':
        next = (current + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        next = (current - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    selectTab(tablist, block, tabs[next], true);
  });

  selectTab(tablist, block, tabs[0]);
}
