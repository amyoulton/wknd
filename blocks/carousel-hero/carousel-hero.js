import { createOptimizedPicture } from '../../scripts/aem.js';

let carouselId = 0;

function optimizeImages(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '2000' }]));
  });
}

function updateActiveSlide(block, slideIndex) {
  block.dataset.activeSlide = slideIndex;
  block.querySelectorAll('.carousel-hero-slide').forEach((slide, idx) => {
    const active = idx === slideIndex;
    slide.setAttribute('aria-hidden', !active);
    slide.querySelectorAll('a').forEach((link) => {
      if (active) link.removeAttribute('tabindex');
      else link.setAttribute('tabindex', '-1');
    });
  });
  block.querySelectorAll('.carousel-hero-slide-indicator button').forEach((button, idx) => {
    if (idx === slideIndex) {
      button.setAttribute('disabled', true);
      button.setAttribute('aria-current', true);
    } else {
      button.removeAttribute('disabled');
      button.removeAttribute('aria-current');
    }
  });
}

function showSlide(block, slideIndex) {
  const slides = block.querySelectorAll('.carousel-hero-slide');
  if (!slides.length) return;
  let idx = slideIndex;
  if (idx < 0) idx = slides.length - 1;
  if (idx >= slides.length) idx = 0;
  block.querySelector('.carousel-hero-slides').scrollTo({
    top: 0,
    left: slides[idx].offsetLeft,
    behavior: 'smooth',
  });
  updateActiveSlide(block, idx);
}

function bindEvents(block) {
  block.querySelectorAll('.carousel-hero-slide-indicator').forEach((indicator) => {
    indicator.querySelector('button').addEventListener('click', () => {
      showSlide(block, parseInt(indicator.dataset.targetSlide, 10));
    });
  });
  block.querySelector('.slide-prev').addEventListener('click', () => {
    showSlide(block, parseInt(block.dataset.activeSlide || '0', 10) - 1);
  });
  block.querySelector('.slide-next').addEventListener('click', () => {
    showSlide(block, parseInt(block.dataset.activeSlide || '0', 10) + 1);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        updateActiveSlide(block, parseInt(entry.target.dataset.slideIndex, 10));
      }
    });
  }, { threshold: 0.5 });
  block.querySelectorAll('.carousel-hero-slide').forEach((slide) => observer.observe(slide));
}

function createSlide(row, slideIndex, id) {
  const slide = document.createElement('li');
  slide.className = 'carousel-hero-slide';
  slide.dataset.slideIndex = slideIndex;
  slide.id = `carousel-hero-${id}-slide-${slideIndex}`;

  [...row.children].forEach((cell) => {
    const hasPicture = cell.querySelector('picture');
    const hasText = cell.textContent.trim().length > 0;
    // image-only slides: drop empty cells so no blank text panel renders
    if (!hasPicture && !hasText) return;
    if (hasPicture && !hasText) cell.classList.add('carousel-hero-slide-image');
    else cell.classList.add('carousel-hero-slide-content');
    slide.append(cell);
  });

  const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && heading.id) slide.setAttribute('aria-labelledby', heading.id);
  return slide;
}

export default function decorate(block) {
  carouselId += 1;
  block.id = `carousel-hero-${carouselId}`;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');

  const rows = [...block.children].filter((row) => row.textContent.trim() || row.querySelector('picture'));
  const isSingleSlide = rows.length < 2;

  const container = document.createElement('div');
  container.className = 'carousel-hero-slides-container';
  const slidesWrapper = document.createElement('ul');
  slidesWrapper.className = 'carousel-hero-slides';
  container.append(slidesWrapper);

  let indicators;
  const controls = document.createElement('div');
  controls.className = 'carousel-hero-controls';
  if (!isSingleSlide) {
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Carousel Slide Controls');
    indicators = document.createElement('ol');
    indicators.className = 'carousel-hero-slide-indicators';
    nav.append(indicators);

    const buttons = document.createElement('div');
    buttons.className = 'carousel-hero-navigation-buttons';
    buttons.innerHTML = `
      <button type="button" class="slide-prev" aria-label="Previous Slide"></button>
      <button type="button" class="slide-next" aria-label="Next Slide"></button>
    `;
    controls.append(nav, buttons);
  }

  rows.forEach((row, idx) => {
    slidesWrapper.append(createSlide(row, idx, carouselId));
    if (indicators) {
      const indicator = document.createElement('li');
      indicator.className = 'carousel-hero-slide-indicator';
      indicator.dataset.targetSlide = idx;
      indicator.innerHTML = `<button type="button" aria-label="Show Slide ${idx + 1} of ${rows.length}"></button>`;
      indicators.append(indicator);
    }
  });

  optimizeImages(slidesWrapper);
  block.replaceChildren(container);
  if (!isSingleSlide) {
    block.append(controls);
    updateActiveSlide(block, 0);
    bindEvents(block);
  }
}
