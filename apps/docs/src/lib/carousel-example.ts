import type { WarCarousel } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';
import { picture } from './lightbox-example.js';

export const SCENES = [
  'Dunes',
  'Harbour',
  'Forest',
  'Glacier',
  'Canyon',
  'Meadow',
  'Lagoon',
  'Summit',
];

/** One picture slide with an accessible description and a caption. */
export function pictureSlide(
  doc: Document,
  index: number,
  width = 640,
): HTMLElement {
  const figure = doc.createElement('figure');
  const img = doc.createElement('img');
  img.src = picture(SCENES[index % SCENES.length]!, index * 45 + 15, width);
  img.alt = `${SCENES[index % SCENES.length]} landscape`;
  img.draggable = false;
  const caption = doc.createElement('figcaption');
  caption.textContent = `${SCENES[index % SCENES.length]}, picture ${index + 1}`;
  figure.setAttribute('data-caption', caption.textContent);
  figure.append(img, caption);
  return figure;
}

/** A plain text card, for layouts that do not need pictures. */
export function cardSlide(doc: Document, index: number): HTMLElement {
  const card = doc.createElement('div');
  card.textContent = `Card ${index + 1}`;
  card.style.cssText =
    'display:grid;place-items:center;min-block-size:7rem;border:1px solid;border-radius:.5rem;padding:.5rem';
  return card;
}

export const warCarouselExample = defineKitExample<WarCarousel>({
  tag: 'war-carousel',
  react: 'WarCarousel',
  events: [
    'war-slide-change',
    'war-autoplay-change',
    'war-image-error',
    'war-a11y-issue',
    'war-zoom',
  ],
  prepare(carousel, { doc }) {
    if (carousel.hasAttribute('data-empty')) return;
    for (let i = 0; i < 6; i++) carousel.append(pictureSlide(doc, i));
    carousel.setAttribute('label', 'Landscapes');
  },
  show: (carousel) => void carousel.goTo(0),
});
