import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-slider.js';
import type { WarSlider } from './war-slider.js';
import { SLIDER_LOCALE_LOADERS } from './slider-locale-bundles.js';
import { presetsStyles } from './slider-styles-presets.js';

type Loader = (typeof SLIDER_LOCALE_LOADERS)[string];
const loaders: Record<string, Loader> = SLIDER_LOCALE_LOADERS;
const original = { ...SLIDER_LOCALE_LOADERS };

afterEach(() => {
  Object.assign(loaders, original);
  document.body.replaceChildren();
});

function mount(props: Partial<WarSlider>): WarSlider {
  const slider = document.createElement('war-slider') as WarSlider;
  Object.assign(slider, props);
  return document.body.appendChild(slider);
}

const readText = (slider: WarSlider) =>
  (slider as unknown as { getMessage(key: string): string }).getMessage(
    'sliderReadOnly',
  );

describe('slider: texts and styles that download when used', () => {
  it('shows the texts of a language once they arrive', async () => {
    const slider = mount({ locale: 'fr' });
    await vi.waitFor(() =>
      expect(readText(slider)).toBe('Lecture seule'),
    );
  });

  it('paints in English when the download fails and asks again', async () => {
    // Both askers of the first update fail: the paint and the repaint request.
    const load = vi
      .fn(original['de'])
      .mockRejectedValueOnce(new Error('offline'))
      .mockRejectedValueOnce(new Error('offline'));
    loaders['de'] = load;
    const slider = mount({ locale: 'de' });
    await slider.updateComplete;
    expect(slider.shadowRoot!.querySelector('.base')).not.toBeNull();
    await new Promise((done) => setTimeout(done, 20));
    slider.requestUpdate();
    await vi.waitFor(() => expect(readText(slider)).not.toBe('Read-only'));
    expect(load).toHaveBeenCalledTimes(3);
  });

  it('does nothing more on a slider removed during the download', async () => {
    let release = () => {};
    const held = new Promise<void>((done) => (release = done));
    loaders['ja'] = () => held.then(original['ja']);
    const slider = mount({ locale: 'ja' });
    await new Promise((done) => setTimeout(done, 0));
    slider.remove();
    release();
    // The held update still ends, and nothing throws on the removed element.
    await expect(slider.updateComplete).resolves.toBeDefined();
    expect(slider.isConnected).toBe(false);
  });

  it('adopts the preset styles with the first presets painted', async () => {
    const slider = mount({ presets: [
        { label: 'Low', value: 10 },
        { label: 'Half', value: 50 },
      ], });
    await slider.updateComplete;
    const root = slider.shadowRoot!;
    expect(root.querySelector('.preset-btn')).not.toBeNull();
    expect(root.adoptedStyleSheets).toContain(presetsStyles.styleSheet);
  });

  it('paints a built-in language from the first frame', async () => {
    const slider = mount({ locale: 'pl' });
    await slider.updateComplete;
    expect(readText(slider)).not.toBe('Read-only');
  });

  it('stops waiting when the download never ends, then translates', async () => {
    let release = () => {};
    const held = new Promise<void>((done) => (release = done));
    loaders['ar'] = () => held.then(original['ar']);
    const slider = mount({ locale: 'ar' });
    await slider.updateComplete;
    expect(slider.shadowRoot!.querySelector('.base')).not.toBeNull();
    expect(readText(slider)).toBe('Read-only');
    release();
    await vi.waitFor(() => expect(readText(slider)).not.toBe('Read-only'));
  });

  it('does not hold later updates while a new language downloads', async () => {
    const slider = mount({ value: 10 });
    await slider.updateComplete;
    loaders['fr'] = () => new Promise(() => {});
    slider.locale = 'fr';
    slider.value = 40;
    slider.disabled = true;
    await new Promise((done) => setTimeout(done, 20));
    const root = slider.shadowRoot!;
    const thumb = root.querySelector('[role="slider"]')!;
    expect(thumb.getAttribute('aria-valuenow')).toBe('40');
    expect(thumb.getAttribute('aria-disabled')).toBe('true');
  });

  it('paints after being removed while waiting and connected again', async () => {
    loaders['de'] = () => new Promise(() => {});
    const slider = mount({ locale: 'de' });
    await new Promise((done) => setTimeout(done, 0));
    slider.remove();
    document.body.appendChild(slider);
    await slider.updateComplete;
    expect(slider.shadowRoot!.querySelector('.base')).not.toBeNull();
  });
});
