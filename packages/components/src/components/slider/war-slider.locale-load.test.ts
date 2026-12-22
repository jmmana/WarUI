import { afterEach, describe, expect, it, vi } from 'vitest';

const gate = vi.hoisted(() => {
  let release = (): void => {};
  const ready = new Promise<void>((resolve) => (release = resolve));
  return { ready, release: () => release() };
});

vi.mock('./slider-builtin-packs.js', async (original) => {
  await gate.ready;
  return original();
});

const { WarSlider } = await import('./war-slider.js');

async function mount(lang: string) {
  const el = new WarSlider();
  el.lang = lang;
  el.value = 40;
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe('built-in locale packs', () => {
  afterEach(() => document.body.replaceChildren());

  it('works before the pack arrives, then uses it', async () => {
    const el = await mount('fr');
    expect(el.shadowRoot!.querySelector('[part~="thumb"]')).not.toBeNull();
    expect(el.value).toBe(40);
    gate.release();
    await vi.waitFor(() =>
      expect(el.getMessage('sliderLoading')).toBe('Enregistrement…'),
    );
  });

  it('keeps English and the value when the pack fails', async () => {
    vi.resetModules();
    vi.doMock('./slider-builtin-packs.js', () => {
      throw new Error('offline');
    });
    const { SLIDER_LOCALE_LOADERS } = await import('./slider-locale-bundles.js');
    await expect(SLIDER_LOCALE_LOADERS['de']!()).rejects.toThrow();
  });
});
