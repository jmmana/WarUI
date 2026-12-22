// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineFeatures } from '../../base/features.js';
import { WarCopyButton } from './war-copy-button.js';

type Load = typeof WarCopyButton.features.theme.load;

/** Defines a button whose theming code downloads (or fails) when the test says so. */
function defineGated(tag: string, fails = false) {
  const original = WarCopyButton.features.theme;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const load: Load = async () => {
    await gate;
    if (fails) throw new Error('chunk failed');
    return original.load();
  };
  customElements.define(
    tag,
    class extends WarCopyButton {
      static override features = defineFeatures({
        ...WarCopyButton.features,
        theme: { ...original, load },
      });
    },
  );
  return release;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

function mount(tag: string): { el: WarCopyButton; written: string[] } {
  const written: string[] = [];
  const el = document.createElement(tag) as WarCopyButton;
  el.value = 'secret';
  el.fontScale = 2;
  el.clipboard = {
    writeText: (text: string) => Promise.resolve(void written.push(text)),
  };
  document.body.append(el);
  return { el, written };
}

const sheetText = (el: WarCopyButton) =>
  [...el.shadowRoot!.adoptedStyleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join(' ') + (el.shadowRoot!.textContent ?? '');

describe('war-copy-button before and without its theme feature', () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it('paints once, already themed, and copies while the code is on its way', async () => {
    const release = defineGated('war-copy-button-slow-theme');
    const { el, written } = mount('war-copy-button-slow-theme');
    await settle();
    expect(el.shadowRoot!.querySelector('button')).toBeNull();
    el.click();
    await settle();
    expect(written).toEqual(['secret']);
    release();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('button')).not.toBeNull();
    expect(sheetText(el)).toContain('--war-font-size-md: 2rem');
  });

  it('renders with the default look when the download fails', async () => {
    const release = defineGated('war-copy-button-failed-theme', true);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { el, written } = mount('war-copy-button-failed-theme');
    release();
    await el.updateComplete;
    const button = el.shadowRoot!.querySelector('button')!;
    button.click();
    await settle();
    expect(written).toEqual(['secret']);
    expect(sheetText(el)).not.toContain('--war-font-size-md: 2rem');
  });
});
