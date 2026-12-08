/**
 * hero-fullbleed: full-width photo with a darkening overlay, headline and CTA
 * pinned bottom-left. Authoring: one row with the image, one row with the text
 * (heading, optional paragraph, CTA link). Either row may be missing or merged.
 * @param {Element} block The hero-fullbleed block element
 */
export default function decorate(block) {
  const picture = block.querySelector('picture');
  const content = document.createElement('div');
  content.className = 'hero-fullbleed-content';

  [...block.querySelectorAll(':scope > div > div')].forEach((cell) => {
    [...cell.children].forEach((child) => {
      if (child === picture || child.contains(picture)) return;
      content.append(child);
    });
  });

  const media = document.createElement('div');
  media.className = 'hero-fullbleed-media';
  if (picture) {
    const img = picture.querySelector('img');
    if (img) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    }
    media.append(picture);
  }

  block.replaceChildren(media, content);
}
