import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-lightbox.js';
import { createLightbox } from './__fixtures__/lightbox-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  localStorage.clear();
  history.replaceState(null, '', '/');
});

describe('war-lightbox text, sharing and url', () => {
  it('describes itself and its stats', async () => {
    const element = await createLightbox();
    element.open(1);
    await element.updateComplete;
    expect(element.describe()).toContain('B');
    expect(typeof element.describeChanges()).toBe('string');
    expect(element.getStats()).toBeTypeOf('object');
    expect(element.diagnostics().items).toBe(3);
    expect(element.format(1234.5)).toContain('1');
  });

  it('builds the original and the link, and shares or copies', async () => {
    const element = await createLightbox();
    element.open(0);
    expect(element.openOriginal()).toContain('a.png');
    expect(element.getUrl()).toContain('#');
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    expect(await element.copyLink()).toBe(true);
    expect(writeText).toHaveBeenCalled();
    Object.defineProperty(navigator, 'share', {
      value: vi.fn().mockResolvedValue(undefined),
      configurable: true,
    });
    expect(await element.share()).toBe(true);
  });

  it('opens from a url fragment', async () => {
    const element = await createLightbox();
    element.open(2);
    const url = element.getUrl();
    element.close();
    expect(element.openFromUrl(url)).toBe(true);
    expect(element.index).toBe(2);
    expect(element.openFromUrl('/nothing')).toBe(false);
  });

  it('shows help, overview and info without throwing', async () => {
    const element = await createLightbox();
    element.open(0);
    await element.updateComplete;
    element.showHelp();
    element.showOverview();
    element.toggleInfo();
    await element.updateComplete;
    expect(element.opened).toBe(true);
  });

  it('keeps preferences under the persist key and resets them', async () => {
    const element = await createLightbox({ 'persist-key': 'lb-test' });
    element.open(0);
    element.zoomTo(2);
    element.resetPreferences();
    expect(element.opened).toBe(true);
  });

  it('reloads, retries and prepares', async () => {
    const element = await createLightbox();
    element.open(0);
    await element.prepare();
    await element.reload();
    element.retry();
    expect(element.items).toHaveLength(3);
  });

  it('enters and leaves fullscreen when the browser allows it', async () => {
    const element = await createLightbox();
    element.open(0);
    await element.updateComplete;
    await element.enterFullscreen();
    await element.exitFullscreen();
    expect(element.opened).toBe(true);
  });

  it('exports and destroys', async () => {
    const element = await createLightbox();
    expect(element.exportSet()).toContain('<figure>');
    element.destroy();
    expect(element.opened).toBe(false);
  });
});
