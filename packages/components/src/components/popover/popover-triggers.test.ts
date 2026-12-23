import type { WarPopover } from './war-popover.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  makePopover,
  pointer,
  wait,
} from './__fixtures__/popover-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-popover triggers', () => {
  it('opens on hover and closes on leave', async () => {
    const { pop, anchor } = await makePopover({ trigger: 'hover' });
    anchor.dispatchEvent(pointer('pointerenter'));
    await wait();
    expect(pop.open).toBe(true);
    anchor.dispatchEvent(pointer('pointerleave'));
    await wait();
    expect(pop.open).toBe(false);
  });

  it('opens on focus and closes on blur', async () => {
    const { pop, anchor } = await makePopover({ trigger: 'focus' });
    anchor.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await wait();
    expect(pop.open).toBe(true);
    anchor.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await wait();
    expect(pop.open).toBe(false);
  });

  it('opens with the context menu event and key', async () => {
    const { pop, anchor } = await makePopover({ trigger: 'contextmenu' });
    anchor.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    await wait();
    expect(pop.open).toBe(true);
    await pop.hide();
    anchor.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true }),
    );
    await wait();
    expect(pop.open).toBe(true);
  });

  it('opens on a long press and not on a short one', async () => {
    const { pop, anchor } = await makePopover({
      trigger: 'longpress',
      pressDelay: 20,
    });
    anchor.dispatchEvent(pointer('pointerdown'));
    anchor.dispatchEvent(pointer('pointerup'));
    await wait(40);
    expect(pop.open).toBe(false);
    anchor.dispatchEvent(pointer('pointerdown'));
    await wait(40);
    expect(pop.open).toBe(true);
    anchor.dispatchEvent(pointer('pointerup'));
  });

  it('cancels a long press when the pointer moves away', async () => {
    const { pop, anchor } = await makePopover({
      trigger: 'longpress',
      pressDelay: 20,
    });
    anchor.dispatchEvent(pointer('pointerdown', 0, 0));
    anchor.dispatchEvent(pointer('pointermove', 50, 50));
    await wait(40);
    expect(pop.open).toBe(false);
  });

  it('toggles with Enter on a non-native anchor', async () => {
    const pop = document.createElement('war-popover') as WarPopover;
    pop.transition = 'none';
    const anchor = document.createElement('div');
    anchor.slot = 'trigger';
    anchor.tabIndex = 0;
    pop.append(anchor);
    document.body.append(pop);
    await pop.updateComplete;
    anchor.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await wait();
    expect(pop.open).toBe(true);
  });

  it('positions at a given point and follows the selection', async () => {
    const { pop } = await makePopover({
      anchorPoint: { x: 40, y: 60 },
    });
    await pop.show();
    expect(pop.getState().open).toBe(true);
    pop.anchorRect = { x: 1, y: 2, width: 3, height: 4 };
    await pop.show();
    expect(pop.open).toBe(true);
  });
});
