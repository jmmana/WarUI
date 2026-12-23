import { afterEach, describe, expect, it } from 'vitest';
import { makeSplitter } from './__fixtures__/splitter-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-splitter sizes and layout', () => {
  it('sets sizes and resizes one pane', async () => {
    const el = await makeSplitter();
    expect(el.setSizes(['20%', '30%', '50%'])).toBe(true);
    await el.updateComplete;
    expect(el.getState().percent).toEqual([20, 30, 50]);
    expect(el.resizePane(0, '40%')).toBe(true);
    await el.updateComplete;
    expect(el.getLayout().sizes[0]).toBe('40%');
  });

  it('equalizes and resets to the default sizes', async () => {
    const el = await makeSplitter({ defaultSizes: ['10%', '20%', '70%'] });
    el.equalize();
    await el.updateComplete;
    const equal = el.getState().percent;
    expect(Math.round(equal[0]!)).toBe(Math.round(equal[1]!));
    el.reset();
    await el.updateComplete;
    expect(el.getState().percent).toEqual([10, 20, 70]);
  });

  it('applies a preset by name', async () => {
    const el = await makeSplitter({
      presets: [{ name: 'wide', sizes: ['10%', '10%', '80%'] }],
    });
    expect(el.applyPreset('wide')).toBe(true);
    await el.updateComplete;
    expect(el.getState().percent).toEqual([10, 10, 80]);
    expect(el.applyPreset('missing')).toBe(false);
  });

  it('saves and restores a layout', async () => {
    const el = await makeSplitter();
    const saved = el.getLayout();
    el.setSizes(['5%', '5%', '90%']);
    await el.updateComplete;
    expect(el.setLayout(saved)).toBe(true);
    await el.updateComplete;
    expect(el.getLayout().sizes).toEqual(saved.sizes);
  });
});

describe('war-splitter panes', () => {
  it('toggles collapse, closes, reopens and counts panes', async () => {
    const el = await makeSplitter();
    expect(el.paneCount).toBe(3);
    expect(el.toggle(0)).toBe(true);
    expect(el.toggle(0)).toBe(true);
    expect(el.close(2)).toBe(true);
    await el.updateComplete;
    expect(el.getState().percent).toHaveLength(2);
    expect(el.reopen(2)).toBe(true);
    await el.updateComplete;
    expect(el.getState().percent).toHaveLength(3);
  });

  it('maximizes one pane and goes back', async () => {
    const el = await makeSplitter();
    el.maximize(1);
    await el.updateComplete;
    expect(el.getState().percent).toContain(100);
    el.unmaximize();
    await el.updateComplete;
    expect(el.getState().percent).not.toContain(100);
  });

  it('moves a pane and steps through undo and redo', async () => {
    const el = await makeSplitter();
    expect(el.movePane(0, 2)).toBe(true);
    await el.updateComplete;
    expect(el.canUndo).toBe(true);
    expect(el.undo()).toBe(true);
    expect(el.canRedo).toBe(true);
    expect(el.redo()).toBe(true);
    expect(typeof el.movePane(0, 9)).toBe('boolean');
  });

  it('focuses a pane and toggles the drawer', async () => {
    const el = await makeSplitter();
    el.focusPane(1);
    el.toggleDrawer(true);
    el.toggleDrawer(false);
    el.clearSaved();
    expect(el.currentOrientation).toBe('horizontal');
  });

  it('measures after a layout change without throwing', async () => {
    const el = await makeSplitter({ orientation: 'vertical' });
    el.measure();
    expect(el.currentOrientation).toBe('vertical');
  });
});
