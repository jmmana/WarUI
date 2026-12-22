import { afterEach, describe, expect, it } from 'vitest';
import type { WarLightbox } from './war-lightbox.js';
import './war-lightbox.js';
import './locales/es.js';

/** Opens a lightbox in one locale and returns what a screen reader calls its slide. */
async function readSlideRole(locale: string): Promise<string | null> {
  const lightbox = document.createElement('war-lightbox') as WarLightbox;
  Object.assign(lightbox, { locale, items: [{ src: 'a.png' }], opened: true });
  document.body.append(lightbox);
  await lightbox.updateComplete;
  return lightbox
    .shadowRoot!.querySelector('.slide')!
    .getAttribute('aria-roledescription');
}

describe('war-lightbox slide texts', () => {
  afterEach(() => document.body.replaceChildren());

  it('follows the Spanish locale', async () => {
    expect(await readSlideRole('es')).toBe('diapositiva');
  });

  it('keeps the English texts', async () => {
    expect(await readSlideRole('en')).toBe('slide');
  });
});
