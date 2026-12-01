/* eslint-disable */
/* global WebImporter */

/**
 * WKND sections transformer.
 * beforeTransform: insert <hr> section breaks before every non-first section
 *   (while parser target elements still exist). Styled sections get a
 *   temporary data-excat-section-id marker; a styled first section gets a
 *   temporary marked <hr> that is removed in afterTransform.
 * afterTransform: insert Section Metadata blocks for styled sections.
 * Verified for templates: home, adventure-listing, adventure-detail
 * (detail rc1 "breadcrumb", detail rc4 "split", home rc4/rc10 and listing rc4
 * "divider-bottom" -> Section Metadata style). The source's visible
 * .separator rules are removed by the cleanup transformer and re-created by
 * the "divider-bottom" section style.
 */

const MARKER = 'data-excat-section-id';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (let i = 0; i < selectors.length; i += 1) {
    const sel = selectors[i];
    if (sel) {
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
        // invalid selector: try the next one
      }
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const sections = payload && payload.template && payload.template.sections;
  if (!Array.isArray(sections) || sections.length < 2) return;
  const document = element.ownerDocument || payload.document;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSectionElement(element, section);
      if (el && el.parentNode) {
        if (i > 0 || section.style) {
          const hr = document.createElement('hr');
          if (section.style) hr.setAttribute(MARKER, section.id);
          el.parentNode.insertBefore(hr, el);
        }
      }
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (section.style) {
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        const meta = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells: { style: section.style },
        });
        if (marker) {
          // Section Metadata goes at the end of the section: before the next break.
          let node = marker.nextSibling;
          let next = null;
          while (node) {
            if (node.nodeType === 1 && node.tagName === 'HR') { next = node; break; }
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
    // clean up any leftover markers
    element.querySelectorAll(`hr[${MARKER}]`).forEach((hr) => hr.removeAttribute(MARKER));
  }
}
