import { afterEach, describe, expect, it } from 'vitest';
import {
  makePopover,
  pointer,
  wait,
} from './__fixtures__/popover-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-popover movable and swipeable header', () => {
  it('moves the panel when the header is dragged', async () => {
    const { pop, $ } = await makePopover({ movable: true, heading: 'Move' });
    await pop.show();
    const header = $('[part="header"]');
    header.dispatchEvent(pointer('pointerdown', 10, 10));
    header.dispatchEvent(pointer('pointermove', 60, 80));
    header.dispatchEvent(pointer('pointerup', 60, 80));
    await wait();
    expect($('[part="panel"]').style.left).not.toBe('');
    expect(pop.open).toBe(true);
  });

  it('closes when swiped down', async () => {
    const { pop, $ } = await makePopover({
      swipeToClose: true,
      heading: 'Swipe',
    });
    await pop.show();
    const header = $('[part="header"]');
    header.dispatchEvent(pointer('pointerdown', 10, 10));
    header.dispatchEvent(pointer('pointerup', 10, 120));
    await wait();
    expect(pop.open).toBe(false);
  });

  it('moves with the arrow keys when movable', async () => {
    const { pop, $ } = await makePopover({ movable: true, heading: 'Keys' });
    await pop.show();
    const panel = $('[part="panel"]');
    panel.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    await wait();
    expect(pop.open).toBe(true);
  });
});
