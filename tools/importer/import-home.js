/* eslint-disable */
/* global WebImporter */

import carouselHeroParser from './parsers/carousel-hero.js';
import columnsFeaturedParser from './parsers/columns-featured.js';
import cardsArticleParser from './parsers/cards-article.js';
import heroPanelParser from './parsers/hero-panel.js';
import wkndCleanupTransformer from './transformers/wknd-cleanup.js';
import wkndSectionsTransformer from './transformers/wknd-sections.js';

const PAGE_TEMPLATE = {
  "name": "home",
  "urls": [
    "https://wknd.site/us/en.html"
  ],
  "representativeUrl": "https://wknd.site/us/en.html",
  "description": "Site home page: hero carousel, featured article, article and adventure card grids, featured adventure teaser",
  "blocks": [
    {
      "name": "carousel-hero",
      "instances": [
        ".carousel.cmp-carousel--hero"
      ]
    },
    {
      "name": "columns-featured",
      "instances": [
        ".teaser.cmp-teaser--featured"
      ]
    },
    {
      "name": "cards-article",
      "instances": [
        ".image-list.list"
      ]
    },
    {
      "name": "hero-panel",
      "instances": [
        ".teaser.cmp-teaser--hero.cmp-teaser--imagebottom"
      ]
    }
  ],
  "urlPattern": "/us/*",
  "sections": [
    {
      "id": "rc2",
      "name": "Hero carousel",
      "selector": [
        ".carousel.cmp-carousel--hero"
      ],
      "style": null,
      "blocks": [
        "carousel-hero"
      ],
      "defaultContent": []
    },
    {
      "id": "rc3",
      "name": "Featured article",
      "selector": [
        ".teaser.cmp-teaser--featured"
      ],
      "style": null,
      "blocks": [
        "columns-featured"
      ],
      "defaultContent": []
    },
    {
      "id": "rc4",
      "name": "Recent Articles heading",
      "selector": [
        ".aem-Grid > .cmp-teaser--featured ~ .title.cmp-title--underline"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        ".aem-Grid > .cmp-teaser--featured ~ .title.cmp-title--underline"
      ]
    },
    {
      "id": "rc5",
      "name": "Recent Articles list",
      "selector": [
        "main.cmp-layout-container--fixed:nth-of-type(1) .aem-Grid > .image-list.list"
      ],
      "style": null,
      "blocks": [
        "cards-article"
      ],
      "defaultContent": []
    },
    {
      "id": "rc6",
      "name": "All Articles CTA",
      "selector": [
        "main.cmp-layout-container--fixed:nth-of-type(1) .aem-Grid > .button.cmp-button--primary"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "main.cmp-layout-container--fixed:nth-of-type(1) .aem-Grid > .button.cmp-button--primary"
      ]
    },
    {
      "id": "rc8",
      "name": "Next Adventures heading",
      "selector": [
        ".aem-Grid > .cmp-button--primary ~ .title.cmp-title--underline"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        ".aem-Grid > .cmp-button--primary ~ .title.cmp-title--underline"
      ]
    },
    {
      "id": "rc9",
      "name": "Climbing New Zealand hero teaser",
      "selector": [
        ".teaser.cmp-teaser--hero.cmp-teaser--imagebottom"
      ],
      "style": null,
      "blocks": [
        "hero-panel"
      ],
      "defaultContent": []
    },
    {
      "id": "rc10",
      "name": "Where do you want to go heading",
      "selector": [
        "main.cmp-layout-container--fixed .aem-Grid > .title:not(.cmp-title--underline)"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "main.cmp-layout-container--fixed .aem-Grid > .title:not(.cmp-title--underline)"
      ]
    },
    {
      "id": "rc11",
      "name": "Adventures list",
      "selector": [
        "main.cmp-layout-container--fixed:not(:nth-of-type(1)) .aem-Grid > .image-list.list"
      ],
      "style": null,
      "blocks": [
        "cards-article"
      ],
      "defaultContent": []
    },
    {
      "id": "rc12",
      "name": "All Trips CTA",
      "selector": [
        "main.cmp-layout-container--fixed:not(:nth-of-type(1)) .aem-Grid > .button.cmp-button--primary"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "main.cmp-layout-container--fixed:not(:nth-of-type(1)) .aem-Grid > .button.cmp-button--primary"
      ]
    }
  ]
};

const parsers = {
  'carousel-hero': carouselHeroParser,
  'columns-featured': columnsFeaturedParser,
  'cards-article': cardsArticleParser,
  'hero-panel': heroPanelParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [wkndSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [wkndCleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
