import { describe, it, expect, afterEach } from 'vitest';
import { WarSlider } from './war-slider.js';
import './war-slider.js';

type Loader = { load: () => Promise<object> };
const features = WarSlider.features as unknown as Record<string, Loader>;
const originals: Record<string, Loader> = { ...features };

/** Replaces a feature loader with one that resolves or rejects when told to. */
function deferLoad(name: string) {
  let release: () => void = () => {};
  let fail: () => void = () => {};
  const gate = new Promise<void>((resolve, reject) => {
    release = resolve;
    fail = () => reject(new Error('offline'));
  });
  const original = originals[name]!;
  let calls = 0;
  // Only the first load is held back, so a later one can succeed after a failure.
  features[name] = {
    ...original,
    load: () => (calls++ === 0 ? gate.then(() => original.load()) : original.load()),
  };
  return { release, fail };
}

function mount(attributes: Record<string, string>): WarSlider {
  const el = document.createElement('war-slider') as WarSlider;
  el.setAttribute('label', 'Level');
  el.setAttribute('default-value', '50');
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  document.body.append(el);
  return el;
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const part = (el: WarSlider, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;

afterEach(() => {
  document.body.replaceChildren();
  Object.assign(features, originals);
});

/** Lets a failed or finished load settle and the element render again. */
async function settle(el: WarSlider) {
  await tick();
  await el.updateComplete;
  await tick();
}

const clickTrigger = (el: WarSlider) => part(el, '[part="popover-trigger"]').click();
const clickIncrement = (el: WarSlider) => part(el, '[part="increment-button"]').click();

describe('war-slider visible controls while their code is missing', () => {
  it('opens the popover clicked during the load', async () => {
    const gate = deferLoad('floating');
    const el = mount({ floating: '' });
    await tick();
    clickTrigger(el);
    gate.release();
    await settle(el);
    expect(el.popoverOpen).toBe(true);
  });

  it('treats several early trigger clicks like the same later ones', async () => {
    const gate = deferLoad('floating');
    const el = mount({ floating: '' });
    await tick();
    clickTrigger(el);
    clickTrigger(el);
    clickTrigger(el);
    gate.release();
    await settle(el);
    expect(el.popoverOpen).toBe(true);
  });

  it('opens the popover on a click after a failed load', async () => {
    const gate = deferLoad('floating');
    const el = mount({ floating: '' });
    await tick();
    clickTrigger(el);
    gate.fail();
    await settle(el);
    expect(el.popoverOpen).toBe(false);
    clickTrigger(el);
    await settle(el);
    expect(el.popoverOpen).toBe(true);
  });

  it('does not open a popover removed during the load', async () => {
    const gate = deferLoad('floating');
    const el = mount({ floating: '' });
    await tick();
    clickTrigger(el);
    el.remove();
    gate.release();
    await settle(el);
    expect(el.popoverOpen).toBe(false);
  });

  it('steps once for a press and click during the load', async () => {
    const gate = deferLoad('buttons');
    const el = mount({ buttons: '' });
    await tick();
    part(el, '[part="increment-button"]').dispatchEvent(
      new PointerEvent('pointerdown', { button: 0, bubbles: true }),
    );
    clickIncrement(el);
    gate.release();
    await settle(el);
    expect(Number(el.getValue())).toBe(51);
  });

  it('steps on a click after a failed load', async () => {
    const gate = deferLoad('buttons');
    const el = mount({ buttons: '' });
    await tick();
    gate.fail();
    await settle(el);
    clickIncrement(el);
    await settle(el);
    expect(Number(el.getValue())).toBe(51);
  });

  it.each(['disabled', 'readonly'])('does not step a slider that became %s', async (state) => {
    const gate = deferLoad('buttons');
    const el = mount({ buttons: '' });
    await tick();
    clickIncrement(el);
    el.setAttribute(state, '');
    gate.release();
    await settle(el);
    expect(Number(el.getValue())).toBe(50);
  });

  it('does not step a slider removed during the load', async () => {
    const gate = deferLoad('buttons');
    const el = mount({ buttons: '' });
    await tick();
    clickIncrement(el);
    el.remove();
    gate.release();
    await settle(el);
    expect(Number(el.getValue())).toBe(50);
  });
});
