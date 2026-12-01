import { createOptimizedPicture, toClassName } from '../../scripts/aem.js';

let blockCount = 0;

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

/**
 * Tabs whose panels hold free-form article content (headings, images,
 * paragraphs, lists). One authored row per tab: label cell, then content
 * cell(s). Panel content is kept as authored.
 * @param {Element} block
 */
export default function decorate(block) {
  blockCount += 1;
  const blockId = `tabs-article-${blockCount}`;

  const tablist = document.createElement('div');
  tablist.className = 'tabs-article-list';
  tablist.setAttribute('role', 'tablist');

  const panels = [];
  const usedIds = new Set();

  [...block.children].forEach((row) => {
    const [labelCell, ...contentCells] = [...row.children];
    const label = labelCell ? labelCell.textContent.trim() : '';
    const hasContent = contentCells.some((cell) => cell.textContent.trim() || cell.querySelector('picture, img'));
    if (!label && !hasContent) return;

    const index = panels.length;
    let slug = toClassName(label) || `tab-${index + 1}`;
    while (usedIds.has(slug)) slug = `${slug}-${index + 1}`;
    usedIds.add(slug);
    const tabId = `${blockId}-tab-${slug}`;
    const panelId = `${blockId}-panel-${slug}`;

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tabs-article-tab';
    tab.id = tabId;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panelId);
    tab.textContent = label || `Tab ${index + 1}`;
    tablist.append(tab);

    const panel = document.createElement('div');
    panel.className = 'tabs-article-panel';
    panel.id = panelId;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabId);
    panel.tabIndex = 0;
    contentCells.forEach((cell) => panel.append(...cell.childNodes));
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
