/* eslint-disable */
/* global WebImporter */

/**
 * WKND (AEM Core Components) cleanup transformer.
 * Removes non-authorable chrome: header/footer experience fragments,
 * mobile nav, tracking iframes, carousel controls, separators, scripts,
 * and tracking/data-layer attributes.
 */

function removeAll(root, selectors) {
  selectors.forEach((sel) => {
    root.querySelectorAll(sel).forEach((el) => el.remove());
  });
}

export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    // primary CTA buttons in default content: bold the link so EDS renders a primary button
    element.querySelectorAll('.cmp-button--primary a.cmp-button').forEach((a) => {
      if (a.closest('strong')) return;
      const strong = a.ownerDocument.createElement('strong');
      a.replaceWith(strong);
      strong.append(a);
    });
    removeAll(element, [
      // header / footer experience fragments
      'header.experiencefragment',
      '.cmp-experiencefragment--header',
      'footer.experiencefragment',
      '.cmp-experiencefragment--footer',
      // mobile navigation chrome rendered outside the XF
      '#toggleNav',
      '#mobileNav',
      '.cmp-navigation--mobile',
      // tracking pixels / ID sync iframes
      'iframe[id^="destination_publishing_iframe"]',
      'iframe[src*="demdex.net"]',
      'img[src*="demdex.net"]',
      'img[width="1"][height="1"]',
      // cookie / consent banners
      '#onetrust-consent-sdk',
      '#onetrust-banner-sdk',
      '[class*="cookie-banner"]',
      '[id*="cookie-banner"]',
      // decorative separators (section breaks are inserted by the sections transformer)
      '.separator',
      // non-content
      'script',
      'style',
      'noscript',
      'link',
    ]);

    // Breadcrumb (adventure-detail): authorable default content. Flatten the
    // <nav><ol> into a single paragraph "Adventures > Climbing New Zealand",
    // keeping links. The .breadcrumb wrapper stays so section selectors match.
    element.querySelectorAll('.breadcrumb .cmp-breadcrumb').forEach((nav) => {
      const doc = nav.ownerDocument;
      const items = Array.from(nav.querySelectorAll('.cmp-breadcrumb__item'));
      if (!items.length) return;
      const p = doc.createElement('p');
      items.forEach((li, idx) => {
        if (idx > 0) p.appendChild(doc.createTextNode(' > '));
        const text = (li.textContent || '').replace(/\s+/g, ' ').trim();
        const link = li.querySelector('a[href]');
        if (link) {
          const a = doc.createElement('a');
          a.setAttribute('href', link.getAttribute('href'));
          a.textContent = (link.textContent || '').replace(/\s+/g, ' ').trim() || text;
          p.appendChild(a);
        } else {
          p.appendChild(doc.createTextNode(text));
        }
      });
      nav.replaceWith(p);
    });

    // Empty third-party share widgets (Facebook/Pinterest) next to the
    // "Share this Adventure" heading: remove only when they hold no content.
    element.querySelectorAll('.sharing').forEach((el) => {
      const hasText = (el.textContent || '').trim().length > 0;
      const hasMedia = el.querySelector('img, picture, svg, video');
      if (!hasText && !hasMedia) el.remove();
    });
  }

  if (hookName === 'afterTransform') {
    removeAll(element, [
      // carousel UI controls (if any survive parsing)
      '.cmp-carousel__actions',
      '.cmp-carousel__indicators',
      // stray meta tags inside image wrappers
      'meta',
      'iframe',
      'script',
      'style',
      'noscript',
      'link',
    ]);

    // strip tracking / data-layer attributes
    element.querySelectorAll('*').forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const n = attr.name;
        if (
          n.startsWith('data-cmp-')
          || n === 'data-cmp-data-layer'
          || n.startsWith('data-analytics')
          || n.startsWith('data-track')
          || n === 'onclick'
        ) {
          el.removeAttribute(n);
        }
      });
    });
  }
}
