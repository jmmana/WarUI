/** Lightbox: opens the clicked image in `war-lightbox` (`enableLightbox`). */
import type { WarCarousel } from '../war-carousel.js';

interface LightboxHost {
  lightbox: { items: unknown; open(index: number): void } | null;
  lightboxMode: string;
  slides: HTMLElement[];
  ownerDocument: Document;
  renderRoot: ParentNode;
  goTo(index: number, cause: 'click'): boolean;
}

export async function openLightbox(
  host: WarCarousel,
  index: number,
): Promise<void> {
  await import('../../lightbox/war-lightbox.js');
  const s = host as never as LightboxHost;
  const media = s.slides.map((slide, i) => {
    const img = slide.querySelector('img');
    return {
      src: img?.getAttribute('src') || img?.getAttribute('data-src') || '',
      alt: img?.getAttribute('alt') ?? '',
      title: img?.getAttribute('alt') ?? `${i + 1}`,
    };
  });
  if (!s.lightbox) {
    const box = s.ownerDocument.createElement(
      'war-lightbox',
    ) as never as NonNullable<LightboxHost['lightbox']> & HTMLElement;
    if (s.lightboxMode) box.setAttribute('mode', s.lightboxMode);
    box.addEventListener('war-change', (event) => {
      const detail = (event as CustomEvent<{ index: number }>).detail;
      s.goTo(detail.index, 'click');
    });
    s.renderRoot.append(box);
    s.lightbox = box;
  }
  s.lightbox.items = media;
  s.lightbox.open(index);
}
