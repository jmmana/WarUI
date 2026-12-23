// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { defineFeatures } from '../../base/features.js';
import { WarCollapse } from './war-collapse.js';

type Load = typeof WarCollapse.features.options.load;

/** Defines a collapse whose `options` feature downloads when the test says so. */
function defineGated(tag: string, fails: number) {
  const original = WarCollapse.features.options;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  let failures = fails;
  const load: Load = async () => {
    await gate;
    if (failures-- > 0) throw new Error('chunk failed');
    return original.load();
  };
  customElements.define(
    tag,
    class extends WarCollapse {
      static override features = defineFeatures({
        ...WarCollapse.features,
        options: { ...original, load },
      });
    },
  );
  return release;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

describe('war-collapse before and without its options feature', () => {
  afterEach(() => document.body.replaceChildren());

  it('closes for an outside press made while the feature was loading', async () => {
    const release = defineGated('war-collapse-slow', 0);
    const collapse = document.createElement('war-collapse-slow') as WarCollapse;
    collapse.closeOnOutside = true;
    collapse.defaultOpen = true;
    document.body.append(collapse);
    await settle();
    expect(collapse.open).toBe(true);

    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
    document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
    release();
    await settle();

    expect(collapse.open).toBe(false);
  });

  it('keeps the trigger working and offers Retry when the feature fails', async () => {
    const release = defineGated('war-collapse-broken', 100);
    const collapse = document.createElement('war-collapse-broken') as WarCollapse;
    collapse.contentProvider = () => Promise.resolve('Loaded');
    document.body.append(collapse);
    release();
    await settle();

    collapse.shadowRoot!.querySelector('button')!.click();
    await settle();
    expect(collapse.open).toBe(true);
    expect(collapse.querySelector('[data-war-error] button')).not.toBeNull();
    collapse.shadowRoot!.querySelector('button')!.click();
    await settle();
    expect(collapse.open).toBe(false);
  });
});
