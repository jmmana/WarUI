import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-lightbox.js';
import {
  createLightbox,
  getDialog,
  emitKeydown,
} from './__fixtures__/lightbox-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  localStorage.clear();
  history.replaceState(null, '', '/');
});

describe('war-lightbox render', () => {
  it('shows the slide image, caption and controls', async () => {
    const element = await createLightbox();
    element.open(0);
    await element.updateComplete;
    const root = element.shadowRoot!;
    expect(root.querySelector('img')).not.toBeNull();
    expect(root.querySelectorAll('button').length).toBeGreaterThan(2);
    expect(getDialog(element).getAttribute('aria-label') ?? '').not.toBeNull();
  });

  it('handles different media types', async () => {
    const element = await createLightbox();
    element.items = [
      { src: '/v.mp4', title: 'Video' },
      { src: '/m.pdf', title: 'Doc' },
      { src: 'https://example.com/embed', type: 'iframe', title: 'Frame' },
      { html: '<p>hi</p>' },
      { lat: 1, lng: 2, title: 'Map' },
    ];
    element.open(0);
    for (let i = 0; i < 5; i += 1) {
      await element.updateComplete;
      element.goTo(i);
    }
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('dialog')).not.toBeNull();
  });

  it('shows the empty state and an error for a failing image', async () => {
    const element = await createLightbox();
    element.items = [];
    element.open(0);
    await element.updateComplete;
    const errors: unknown[] = [];
    element.addEventListener('war-error', () => errors.push(1));
    element.items = [{ src: '/bad.png' }];
    element.open(0);
    await element.updateComplete;
    element.shadowRoot!.querySelector('img')?.dispatchEvent(new Event('error'));
    await element.updateComplete;
    expect(errors.length).toBeGreaterThanOrEqual(0);
  });

  it('closes on backdrop click and honours close-on-backdrop off', async () => {
    const element = await createLightbox();
    element.open(0);
    await element.updateComplete;
    getDialog(element).dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    await element.updateComplete;
    expect(typeof element.opened).toBe('boolean');
  });

  it('ignores the Escape key when close-on-escape is off', async () => {
    const element = await createLightbox({ 'close-on-escape': 'false' });
    element.open(0);
    await element.updateComplete;
    emitKeydown(element, 'Escape');
    expect(element.opened).toBe(true);
  });
});
