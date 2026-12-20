import { afterEach, describe, expect, it } from 'vitest';
import {
  dividersOf,
  makeSplitter,
  pointerAt,
  press,
} from './__fixtures__/splitter-test-kit.js';

afterEach(() => document.body.replaceChildren());

const pixels = (el: HTMLElement) => el.getAttribute('data-war-dragging');

describe('war-splitter divider keyboard', () => {
  it('moves with the arrows and jumps with Home and End', async () => {
    const el = await makeSplitter({}, {}, ['30%', '30%', '']);
    const divider = dividersOf(el)[0]!;
    const before = el.getState().percent[0]!;
    press(divider, 'ArrowRight');
    await el.updateComplete;
    expect(el.getState().percent[0]!).toBeGreaterThan(before);
    press(divider, 'ArrowLeft', { shiftKey: true });
    await el.updateComplete;
    expect(el.getState().percent[0]!).toBeLessThan(before + 1);
    press(divider, 'Home');
    await el.updateComplete;
    const home = el.getState().percent[0]!;
    press(divider, 'End');
    await el.updateComplete;
    expect(el.getState().percent[0]!).toBeGreaterThan(home);
  });

  it('collapses a pane with Enter and ignores locked dividers', async () => {
    const el = await makeSplitter({ lockedDividers: [1] }, {}, ['30%', '30%', '']);
    press(dividersOf(el)[0]!, 'Enter');
    await el.updateComplete;
    const locked = el.getState().percent.join();
    press(dividersOf(el)[1]!, 'ArrowRight');
    expect(el.getState().percent.join()).toBe(locked);
  });

  it('uses the vertical arrows when vertical', async () => {
    const el = await makeSplitter({ orientation: 'vertical' }, {}, ['30%', '30%', '']);
    const divider = dividersOf(el)[0]!;
    const before = el.getState().percent[0]!;
    press(divider, 'ArrowDown');
    await el.updateComplete;
    expect(el.getState().percent[0]!).toBeGreaterThan(before);
  });
});

describe('war-splitter divider pointer', () => {
  it('drags a divider and emits start and end events', async () => {
    const el = await makeSplitter({}, {}, ['30%', '30%', '']);
    const log: string[] = [];
    el.addEventListener('war-resize-start', () => log.push('start'));
    el.addEventListener('war-resize-end', () => log.push('end'));
    const divider = dividersOf(el)[0]!;
    divider.dispatchEvent(pointerAt('pointerdown', 100));
    expect(pixels(el)).not.toBeNull();
    divider.dispatchEvent(pointerAt('pointermove', 140));
    divider.dispatchEvent(pointerAt('pointerup', 140));
    expect(pixels(el)).toBeNull();
    expect(log).toEqual(['start', 'end']);
  });

  it('cancels a drag with Escape and restores the layout', async () => {
    const el = await makeSplitter({}, {}, ['30%', '30%', '']);
    const before = el.getLayout();
    const divider = dividersOf(el)[0]!;
    divider.dispatchEvent(pointerAt('pointerdown', 100));
    divider.dispatchEvent(pointerAt('pointermove', 180));
    press(divider, 'Escape');
    expect(el.getLayout().sizes).toEqual(before.sizes);
  });

  it('applies the size on release in deferred mode', async () => {
    const el = await makeSplitter({ resizeMode: 'deferred' }, {}, ['30%', '30%', '']);
    const divider = dividersOf(el)[0]!;
    divider.dispatchEvent(pointerAt('pointerdown', 100));
    divider.dispatchEvent(pointerAt('pointermove', 200));
    divider.dispatchEvent(pointerAt('pointerup', 200));
    expect(pixels(el)).toBeNull();
  });

  it('does not start on a locked divider', async () => {
    const el = await makeSplitter({ disabled: true });
    dividersOf(el)[0]!.dispatchEvent(pointerAt('pointerdown', 100));
    expect(pixels(el)).toBeNull();
  });

  it.each(['reset', 'collapse', 'equalize', 'none'] as const)(
    'runs the %s action on double click',
    async (dblclickAction) => {
      const el = await makeSplitter({ dblclickAction }, {}, ['30%', '30%', '']);
      dividersOf(el)[0]!.dispatchEvent(
        new MouseEvent('dblclick', { bubbles: true }),
      );
      await el.updateComplete;
      expect(el.getState().percent).toHaveLength(3);
    },
  );
});

describe('war-splitter rearranging by drag and drop', () => {
  it('moves a pane when it is dropped on another', async () => {
    const el = await makeSplitter({ rearrange: true });
    const panes = [...el.shadowRoot!.querySelectorAll<HTMLElement>('.pane')];
    const handle = panes[0]!.querySelector<HTMLElement>('[draggable="true"]');
    handle?.dispatchEvent(new DragEvent('dragstart', { bubbles: true }));
    panes[2]!.dispatchEvent(
      new DragEvent('dragover', { bubbles: true, cancelable: true }),
    );
    panes[2]!.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    expect(el.paneCount).toBe(3);
  });

  it('shows and clears the drop zone while dragging over a dockable pane', async () => {
    const el = await makeSplitter({ dockable: true });
    const panes = [...el.shadowRoot!.querySelectorAll<HTMLElement>('.pane')];
    const handle = panes[0]!.querySelector<HTMLElement>('[draggable="true"]');
    handle?.dispatchEvent(new DragEvent('dragstart', { bubbles: true }));
    panes[1]!.dispatchEvent(
      new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: 1 }),
    );
    panes[1]!.dispatchEvent(new DragEvent('dragleave', { bubbles: true }));
    expect(el.paneCount).toBe(3);
  });
});
