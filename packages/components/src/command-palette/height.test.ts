import { describe, expect, it } from 'vitest';
import {
  heightStyles,
  resolveHeight,
  revealScrollTop,
  scrollItemIntoView,
} from './height.js';

const env = { viewportWidth: 1000, viewportHeight: 800 };

describe('resolveHeight', () => {
  it('keeps the total within maxHeight and gives the rest to the list', () => {
    const result = resolveHeight(
      { maxHeight: '60vh', rowHeight: 40, chromeHeight: 120 },
      env,
    );
    expect(result.paletteMaxHeight).toBe(480);
    expect(result.listMaxHeight).toBe(360);
    expect(result.listMaxHeight + 120).toBeLessThanOrEqual(480);
  });

  it('never exceeds the viewport', () => {
    expect(
      resolveHeight({ maxHeight: '5000px', rowHeight: 40, chromeHeight: 0 }, env)
        .paletteMaxHeight,
    ).toBe(800);
  });

  it('gives the list one row when maxHeight is smaller than the chrome', () => {
    expect(
      resolveHeight({ maxHeight: '50px', rowHeight: 40, chromeHeight: 120 }, env)
        .listMaxHeight,
    ).toBe(40);
  });

  it('recalculates when the viewport shrinks', () => {
    const options = { maxHeight: '90vh', rowHeight: 40, chromeHeight: 100 };
    const tall = resolveHeight(options, env);
    const short = resolveHeight(options, { ...env, viewportHeight: 400 });
    expect(tall.paletteMaxHeight).toBe(720);
    expect(short.paletteMaxHeight).toBe(360);
    expect(short.listMaxHeight).toBe(260);
  });

  it('falls back to the default for an invalid maxHeight', () => {
    expect(
      resolveHeight({ maxHeight: 'tall', rowHeight: 40, chromeHeight: 0 }, env)
        .paletteMaxHeight,
    ).toBe(480);
  });

  it('applies listMaxHeight as an extra cap but not below one row', () => {
    const options = { maxHeight: '60vh', rowHeight: 40, chromeHeight: 120 };
    expect(
      resolveHeight({ ...options, listMaxHeight: '200px' }, env).listMaxHeight,
    ).toBe(200);
    expect(
      resolveHeight({ ...options, listMaxHeight: '10px' }, env).listMaxHeight,
    ).toBe(40);
    expect(
      resolveHeight({ ...options, listMaxHeight: '900px' }, env).listMaxHeight,
    ).toBe(360);
  });
});

describe('heightStyles', () => {
  const styles = heightStyles({ paletteMaxHeight: 480, listMaxHeight: 360 }, 40);

  it('makes only the list scroll', () => {
    expect(styles.list.overflow).toBe('auto');
    expect(styles.palette).not.toHaveProperty('overflow');
    expect(styles.palette).not.toHaveProperty('overflowY');
  });

  it('has no fixed height so short lists shrink to fit', () => {
    for (const key of ['height', 'blockSize', 'minBlockSize']) {
      expect(styles.palette).not.toHaveProperty(key);
    }
    expect(styles.list).not.toHaveProperty('blockSize');
    expect(styles.list.minBlockSize).toBe('40px');
    expect(styles.palette.maxBlockSize).toBe('480px');
  });
});

describe('keeping the active item in view', () => {
  const view = { top: 100, height: 200 };

  it('does not scroll when the item is fully visible', () => {
    expect(revealScrollTop(view, { top: 150, height: 40 }, 30)).toBe(30);
  });

  it('scrolls up to reveal an item above', () => {
    expect(revealScrollTop(view, { top: 80, height: 40 }, 100)).toBe(80);
  });

  it('scrolls down to reveal an item below, fully', () => {
    expect(revealScrollTop(view, { top: 280, height: 40 }, 0)).toBe(20);
  });

  it('aligns an item taller than the view to its top', () => {
    expect(revealScrollTop(view, { top: 300, height: 400 }, 0)).toBe(200);
  });

  it('updates scrollTop on the list and honors scrollActiveIntoView=false', () => {
    const rect = (top: number, height: number) => () => ({ top, height });
    const make = () => ({
      scrollTop: 0,
      getBoundingClientRect: rect(100, 200),
    });
    const item = { getBoundingClientRect: rect(280, 40) };
    const list = make();
    scrollItemIntoView(list as unknown as HTMLElement, item as unknown as HTMLElement);
    expect(list.scrollTop).toBe(20);
    const off = make();
    scrollItemIntoView(off as unknown as HTMLElement, item as unknown as HTMLElement, false);
    expect(off.scrollTop).toBe(0);
  });
});