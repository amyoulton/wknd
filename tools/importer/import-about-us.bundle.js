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

  // tools/importer/import-about-us.js
  var import_about_us_exports = {};
  __export(import_about_us_exports, {
    default: () => import_about_us_default
  });

  // tools/importer/parsers/cards-profile.js
  var CARD_CLASS = "cmp-experience-fragment--contributor";
  var CONSUMED = "data-cards-profile-consumed";
  function isCard(el) {
    return !!el && el.nodeType === 1 && el.classList.contains(CARD_CLASS);
  }
  function runStart(card) {
    let start = card;
    while (isCard(start.previousElementSibling)) start = start.previousElementSibling;
    return start;
  }
  function runCards(start) {
    const cards = [];
    let el = start;
    while (isCard(el)) {
      cards.push(el);
      el = el.nextElementSibling;
    }
    return cards;
  }
  function precedingHeading(start) {
    let el = start.previousElementSibling;
    while (el && !isCard(el)) {
      const h = el.matches("h1, h2, h3, h4, h5, h6") ? el : el.querySelector("h1, h2, h3, h4, h5, h6");
      if (h && h.textContent.trim()) return h.textContent.trim();
      el = el.previousElementSibling;
    }
    return "";
  }
  function isFirstRun(start) {
    let el = start.previousElementSibling;
    while (el) {
      if (isCard(el) || el.hasAttribute(CONSUMED) || el.querySelector(`.${CARD_CLASS}, [${CONSUMED}]`)) return false;
      el = el.previousElementSibling;
    }
    return true;
  }
  function buildRow(card, document) {
    const nameEl = card.querySelector(".title:not(.cmp-title--black) h3, h3");
    const name = nameEl ? nameEl.textContent.trim() : "";
    const roleEl = card.querySelector("h5");
    const role = roleEl ? roleEl.textContent.trim() : "";
    const img = card.querySelector(".cmp-image img, img");
    let imageCell = "";
    if (img && img.getAttribute("src")) {
      if (!img.getAttribute("alt") && name) img.setAttribute("alt", name);
      imageCell = img;
    }
    const body = [];
    if (name) {
      const h3 = document.createElement("h3");
      h3.textContent = name;
      body.push(h3);
    }
    if (role) {
      const p = document.createElement("p");
      p.textContent = role;
      body.push(p);
    }
    const links = [...card.querySelectorAll(".cmp-buildingblock--btn-list a[href], a.cmp-button[href]")].filter((a, i, all) => all.indexOf(a) === i);
    const socialLinks = links.map((a) => {
      const textEl = a.querySelector(".cmp-button__text");
      const text = (textEl ? textEl.textContent : a.textContent).trim();
      if (!text) return null;
      const link = document.createElement("a");
      link.href = a.getAttribute("href");
      link.textContent = text;
      return link;
    }).filter(Boolean);
    if (socialLinks.length) {
      const p = document.createElement("p");
      socialLinks.forEach((link, i) => {
        if (i) p.append(document.createElement("br"));
        p.append(link);
      });
      body.push(p);
    }
    if (!imageCell && !body.length) return null;
    return [imageCell, body.length ? body : ""];
  }
  function parse(element, { document }) {
    if (!element || !element.parentElement || element.hasAttribute(CONSUMED)) return;
    const start = runStart(element);
    const cards = runCards(start);
    const heading = precedingHeading(start).toLowerCase();
    let square;
    if (heading.includes("contributor")) square = true;
    else if (heading.includes("guide")) square = false;
    else square = isFirstRun(start);
    const cells = [];
    cards.forEach((card) => {
      const row = buildRow(card, document);
      if (row) cells.push(row);
    });
    cards.forEach((card) => card.setAttribute(CONSUMED, ""));
    if (!cells.length) return;
    const name = square ? "Cards Profile (square)" : "Cards Profile";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    block.setAttribute(CONSUMED, "");
    start.replaceWith(block);
    cards.slice(1).forEach((card) => card.remove());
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

  // tools/importer/import-about-us.js
  var PAGE_TEMPLATE = {
    "name": "about-us",
    "urls": [
      "https://wknd.site/us/en/about-us.html"
    ],
    "representativeUrl": "https://wknd.site/us/en/about-us.html",
    "description": "About Us page: page title, intro text and grids of contributor and guide profile cards (portrait image, name, role, social links).",
    "urlPattern": "/us/en/about-us",
    "blocks": [
      {
        "name": "cards-profile",
        "instances": [
          "main section.cmp-experience-fragment--contributor"
        ]
      }
    ],
    "sections": [
      {
        "id": "rc1",
        "name": "Page title",
        "selector": [
          "main > .cmp-container > .aem-Grid > .title:not(.cmp-title--underline)"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "main > .cmp-container > .aem-Grid > .title:not(.cmp-title--underline)"
        ]
      },
      {
        "id": "rc2",
        "name": "Our Contributors",
        "selector": [
          "main > .cmp-container > .aem-Grid > .title.cmp-title--underline:nth-of-type(2)",
          "main > .cmp-container > .aem-Grid > .text:nth-of-type(3)",
          "main > .cmp-container > .aem-Grid > section.cmp-experience-fragment--contributor:nth-of-type(-n+4)"
        ],
        "style": null,
        "blocks": [
          "cards-profile"
        ],
        "defaultContent": [
          "main > .cmp-container > .aem-Grid > .title.cmp-title--underline:nth-of-type(2)",
          "main > .cmp-container > .aem-Grid > .text:nth-of-type(3)"
        ]
      },
      {
        "id": "rc4",
        "name": "WKND Guides",
        "selector": [
          "main > .cmp-container > .aem-Grid > .title.cmp-title--underline:nth-of-type(4)",
          "main > .cmp-container > .aem-Grid > .text:nth-of-type(5)",
          "main > .cmp-container > .aem-Grid > section.cmp-experience-fragment--contributor:nth-of-type(n+5)"
        ],
        "style": "space-above",
        "blocks": [
          "cards-profile"
        ],
        "defaultContent": [
          "main > .cmp-container > .aem-Grid > .title.cmp-title--underline:nth-of-type(4)",
          "main > .cmp-container > .aem-Grid > .text:nth-of-type(5)"
        ]
      }
    ]
  };
  var parsers = {
    "cards-profile": parse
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
  var import_about_us_default = {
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
  return __toCommonJS(import_about_us_exports);
})();
