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
  const linked = document.createElement('input');
  linked.id = 'linked';
  const player = document.createElement('audio');
  player.id = 'player';
  document.body.append(linked, player, el);
  return el;
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const part = (el: WarSlider, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;

/**
 * Late, failed and cancelled loading of one feature: `act` uses it, `ran` says
 * whether it did something.
 */
function describeLazyFeature(
  name: string,
  attributes: Record<string, string>,
  act: (el: WarSlider) => void,
  ran: (el: WarSlider) => boolean,
) {
  describe(`war-slider lazy ${name}`, () => {
    it('works once the code arrives late', async () => {
      const gate = deferLoad(name);
      const el = mount(attributes);
      await tick();
      act(el);
      gate.release();
      await el.updateComplete;
      act(el);
      await el.updateComplete;
      expect(ran(el)).toBe(true);
    });

    it('stays usable when the code fails to load', async () => {
      const gate = deferLoad(name);
      const el = mount(attributes);
      await tick();
      gate.fail();
      await el.updateComplete;
      expect(() => act(el)).not.toThrow();
      expect(el.getValue()).toBeDefined();
    });

    it('does nothing when removed before the code arrives', async () => {
      const gate = deferLoad(name);
      const el = mount(attributes);
      await tick();
      el.remove();
      gate.release();
      await expect(el.updateComplete).resolves.toBeDefined();
    });
  });
}

afterEach(() => {
  document.body.replaceChildren();
  Object.assign(features, originals);
});

describeLazyFeature(
  'wheel',
  { wheel: '', 'wheel-modifier': 'none' },
  (el) =>
    part(el, '.base').dispatchEvent(
      new WheelEvent('wheel', { deltaY: -100, bubbles: true, composed: true, cancelable: true }),
    ),
  (el) => Number(el.getValue()) !== 50,
);

describeLazyFeature(
  'buttons',
  { buttons: '' },
  (el) => part(el, '[part="increment-button"]').click(),
  (el) => Number(el.getValue()) > 50,
);

describeLazyFeature(
  'hold',
  { 'hold-to-fill': '' },
  (el) =>
    part(el, '.thumb').dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true, composed: true, cancelable: true }),
    ),
  (el) => el.shadowRoot!.querySelector('[data-holding]') !== null || el.hasAttribute('data-holding'),
);

describeLazyFeature(
  'floating',
  { floating: '' },
  (el) => el.openPopover(),
  (el) => el.popoverOpen,
);

describe('war-slider lazy floating calls', () => {
  it('replays open and close in call order', async () => {
    const gate = deferLoad('floating');
    const el = mount({ floating: '' });
    const events: string[] = [];
    el.addEventListener('war-slider-popover-open', () => {
      events.push('open');
    });
    el.addEventListener('war-slider-popover-close', () => {
      events.push('close');
    });
    await tick();
    el.openPopover();
    el.closePopover(false);
    gate.release();
    await el.updateComplete;
    await tick();
    expect(events).toEqual(['open', 'close']);
    expect(el.popoverOpen).toBe(false);
  });
});

describeLazyFeature(
  'linkedElement',
  { 'sync-with': '#linked' },
  () => {},
  () => document.querySelector<HTMLInputElement>('#linked')!.value === '50',
);

let vibrations = 0;
describeLazyFeature(
  'feedbackTone',
  { haptics: '' },
  (el) => {
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      value: () => {
        vibrations += 1;
        return true;
      },
    });
    part(el, '.thumb').dispatchEvent(
      new KeyboardEvent('keydown', { key: Number(el.getValue()) === 100 ? 'Home' : 'End', bubbles: true, composed: true, cancelable: true }),
    );
  },
  () => vibrations > 0,
);

describeLazyFeature(
  'linkGroup',
  { link: 'mix', total: '100' },
  (el) => {
    if (!document.querySelector('#peer')) {
      const peer = mount({ link: 'mix', total: '100', id: 'peer' });
      peer.setAttribute('default-value', '50');
    }
    part(el, '.thumb').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: Number(el.getValue()) === 100 ? 'Home' : 'End',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
  },
  (el) => Number(el.getValue()) + Number(document.querySelector<WarSlider>('#peer')!.getValue()) === 100,
);

describeLazyFeature(
  'media',
  { media: '#player' },
  (el) =>
    part(el, '.thumb').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true, composed: true, cancelable: true }),
    ),
  () => document.querySelector<HTMLMediaElement>('#player')!.volume === 0,
);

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
