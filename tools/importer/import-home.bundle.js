/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-home.js
  var import_home_exports = {};
  __export(import_home_exports, {
    default: () => import_home_default
  });

  // tools/importer/parsers/carousel-hero.js
  function parse(element, { document }) {
    const cells = [];
    const textToParagraphs = (container) => {
      const out = [];
      if (!container) return out;
      const paras = container.querySelectorAll("p");
      if (paras.length) {
        paras.forEach((p) => {
          if (p.textContent.trim()) out.push(p);
        });
      } else if (container.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = container.textContent.trim();
        out.push(p);
      }
      return out;
    };
    const items = element.querySelectorAll(".cmp-carousel__item");
    items.forEach((item) => {
      const img = item.querySelector(".cmp-teaser__image img, img");
      const titleEl = item.querySelector(".cmp-teaser__title");
      const descEl = item.querySelector(".cmp-teaser__description");
      const ctas = item.querySelectorAll(".cmp-teaser__action-container a[href]");
      const content = [];
      if (titleEl && titleEl.textContent.trim()) {
        const h2 = document.createElement("h2");
        h2.textContent = titleEl.textContent.trim();
        content.push(h2);
      }
      content.push(...textToParagraphs(descEl));
      ctas.forEach((a) => {
        const p = document.createElement("p");
        const link = document.createElement("a");
        link.href = a.getAttribute("href");
        link.textContent = a.textContent.trim();
        const strong = document.createElement("strong");
        strong.append(link);
        p.append(strong);
        content.push(p);
      });
      if (!img && !content.length) return;
      if (img && !content.length) {
        cells.push([img]);
        return;
      }
      cells.push([img || "", content.length ? content : ""]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-hero", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-featured.js
  function parse2(element, { document }) {
    const cells = [];
    const img = element.querySelector(".cmp-teaser__image img");
    const pretitle = element.querySelector(".cmp-teaser__pretitle");
    const titleEl = element.querySelector(".cmp-teaser__title");
    const descEl = element.querySelector(".cmp-teaser__description");
    const ctas = element.querySelectorAll(".cmp-teaser__action-container a[href]");
    const content = [];
    if (pretitle && pretitle.textContent.trim()) {
      const p = document.createElement("p");
      p.textContent = pretitle.textContent.trim();
      content.push(p);
    }
    if (titleEl && titleEl.textContent.trim()) {
      const h2 = document.createElement("h2");
      h2.textContent = titleEl.textContent.trim();
      content.push(h2);
    }
    if (descEl) {
      const paras = descEl.querySelectorAll("p");
      if (paras.length) {
        paras.forEach((p) => {
          if (p.textContent.trim()) content.push(p);
        });
      } else if (descEl.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = descEl.textContent.trim();
        content.push(p);
      }
    }
    ctas.forEach((a) => {
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.href = a.getAttribute("href");
      link.textContent = a.textContent.trim();
      const strong = document.createElement("strong");
      strong.append(link);
      p.append(strong);
      content.push(p);
    });
    cells.push([img || "", content.length ? content : ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-featured", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-article.js
  function parse3(element, { document }) {
    const cells = [];
    const items = element.querySelectorAll("li.cmp-image-list__item");
    items.forEach((item) => {
      const img = item.querySelector(".cmp-image-list__item-image img");
      const titleEl = item.querySelector(".cmp-image-list__item-title");
      const titleLink = item.querySelector("a.cmp-image-list__item-title-link[href]");
      const imageLink = item.querySelector("a.cmp-image-list__item-image-link[href]");
      const descEl = item.querySelector(".cmp-image-list__item-description");
      const href = titleLink || imageLink ? (titleLink || imageLink).getAttribute("href") : "";
      let imageCell = "";
      if (img) {
        if (href) {
          const a = document.createElement("a");
          a.href = href;
          a.append(img);
          imageCell = a;
        } else {
          imageCell = img;
        }
      }
      const body = [];
      const title = titleEl ? titleEl.textContent.trim() : "";
      if (title) {
        const p = document.createElement("p");
        if (href) {
          const a = document.createElement("a");
          a.href = href;
          a.textContent = title;
          p.append(a);
        } else {
          p.textContent = title;
        }
        body.push(p);
      }
      if (descEl && descEl.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = descEl.textContent.trim();
        body.push(p);
      }
      if (!imageCell && !body.length) return;
      cells.push([imageCell, body.length ? body : ""]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-article", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-panel.js
  function parse4(element, { document }) {
    const cells = [];
    const img = element.querySelector(".cmp-teaser__image img");
    const titleEl = element.querySelector(".cmp-teaser__title");
    const descEl = element.querySelector(".cmp-teaser__description");
    const ctas = element.querySelectorAll(".cmp-teaser__action-container a[href]");
    const content = [];
    if (titleEl && titleEl.textContent.trim()) {
      const h2 = document.createElement("h2");
      h2.textContent = titleEl.textContent.trim();
      content.push(h2);
    }
    if (descEl) {
      const paras = descEl.querySelectorAll("p");
      if (paras.length) {
        paras.forEach((p) => {
          if (p.textContent.trim()) content.push(p);
        });
      } else if (descEl.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = descEl.textContent.trim();
        content.push(p);
      }
    }
    ctas.forEach((a) => {
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.href = a.getAttribute("href");
      link.textContent = a.textContent.trim();
      const strong = document.createElement("strong");
      strong.append(link);
      p.append(strong);
      content.push(p);
    });
    cells.push([img || ""]);
    cells.push([content.length ? content : ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-panel", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/wknd-cleanup.js
  function removeAll(root, selectors) {
    selectors.forEach((sel) => {
      root.querySelectorAll(sel).forEach((el) => el.remove());
    });
  }
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      element.querySelectorAll(".cmp-button--primary a.cmp-button").forEach((a) => {
        if (a.closest("strong")) return;
        const strong = a.ownerDocument.createElement("strong");
        a.replaceWith(strong);
        strong.append(a);
      });
      removeAll(element, [
        // header / footer experience fragments
        "header.experiencefragment",
        ".cmp-experiencefragment--header",
        "footer.experiencefragment",
        ".cmp-experiencefragment--footer",
        // mobile navigation chrome rendered outside the XF
        "#toggleNav",
        "#mobileNav",
        ".cmp-navigation--mobile",
        // tracking pixels / ID sync iframes
        'iframe[id^="destination_publishing_iframe"]',
        'iframe[src*="demdex.net"]',
        'img[src*="demdex.net"]',
        'img[width="1"][height="1"]',
        // cookie / consent banners
        "#onetrust-consent-sdk",
        "#onetrust-banner-sdk",
        '[class*="cookie-banner"]',
        '[id*="cookie-banner"]',
        // decorative separators (section breaks are inserted by the sections transformer)
        ".separator",
        // non-content
        "script",
        "style",
        "noscript",
        "link"
      ]);
      element.querySelectorAll(".breadcrumb .cmp-breadcrumb").forEach((nav) => {
        const doc = nav.ownerDocument;
        const items = Array.from(nav.querySelectorAll(".cmp-breadcrumb__item"));
        if (!items.length) return;
        const p = doc.createElement("p");
        items.forEach((li, idx) => {
          if (idx > 0) p.appendChild(doc.createTextNode(" > "));
          const text = (li.textContent || "").replace(/\s+/g, " ").trim();
          const link = li.querySelector("a[href]");
          if (link) {
            const a = doc.createElement("a");
            a.setAttribute("href", link.getAttribute("href"));
            a.textContent = (link.textContent || "").replace(/\s+/g, " ").trim() || text;
            p.appendChild(a);
          } else {
            p.appendChild(doc.createTextNode(text));
          }
        });
        nav.replaceWith(p);
      });
      element.querySelectorAll(".sharing").forEach((el) => {
        const hasText = (el.textContent || "").trim().length > 0;
        const hasMedia = el.querySelector("img, picture, svg, video");
        if (!hasText && !hasMedia) el.remove();
      });
    }
    if (hookName === "afterTransform") {
      removeAll(element, [
        // carousel UI controls (if any survive parsing)
        ".cmp-carousel__actions",
        ".cmp-carousel__indicators",
        // stray meta tags inside image wrappers
        "meta",
        "iframe",
        "script",
        "style",
        "noscript",
        "link"
      ]);
      element.querySelectorAll("*").forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
          const n = attr.name;
          if (n.startsWith("data-cmp-") || n === "data-cmp-data-layer" || n.startsWith("data-analytics") || n.startsWith("data-track") || n === "onclick") {
            el.removeAttribute(n);
          }
        });
      });
    }
  }

  // tools/importer/transformers/wknd-sections.js
  var MARKER = "data-excat-section-id";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (let i = 0; i < selectors.length; i += 1) {
      const sel = selectors[i];
      if (sel) {
        try {
          const el = root.querySelector(sel);
          if (el) return el;
        } catch (e) {
        }
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const sections = payload && payload.template && payload.template.sections;
    if (!Array.isArray(sections) || sections.length < 2) return;
    const document = element.ownerDocument || payload.document;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (el && el.parentNode) {
          if (i > 0 || section.style) {
            const hr = document.createElement("hr");
            if (section.style) hr.setAttribute(MARKER, section.id);
            el.parentNode.insertBefore(hr, el);
          }
        }
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (section.style) {
          const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
          const meta = WebImporter.Blocks.createBlock(document, {
            name: "Section Metadata",
            cells: { style: section.style }
          });
          if (marker) {
            let node = marker.nextSibling;
            let next = null;
            while (node) {
              if (node.nodeType === 1 && node.tagName === "HR") {
                next = node;
                break;
              }
              node = node.nextSibling;
            }
            if (next) next.parentNode.insertBefore(meta, next);
            else marker.parentNode.appendChild(meta);
            if (i === 0) marker.remove();
            else marker.removeAttribute(MARKER);
          } else {
            const el = findSectionElement(element, section);
            if (el && el.parentNode) el.parentNode.insertBefore(meta, el.nextSibling);
          }
        }
      }
      element.querySelectorAll(`hr[${MARKER}]`).forEach((hr) => hr.removeAttribute(MARKER));
    }
  }

  // tools/importer/import-home.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "carousel-hero": parse,
    "columns-featured": parse2,
    "cards-article": parse3,
    "hero-panel": parse4
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_home_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_home_exports);
})();
