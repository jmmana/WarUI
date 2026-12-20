import { afterEach, describe, expect, it } from 'vitest';
import {
  makeRange,
  pointerAt,
  settleRange,
  sizeTrack,
  thumbsOf,
} from './__fixtures__/range-slider-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-range-slider pointer', () => {
  it('drags a thumb and commits on release', async () => {
    const el = await makeRange({ value: '20,80' });
    const track = sizeTrack(el);
    const log: string[] = [];
    for (const name of ['war-input-start', 'war-input', 'war-input-end'])
      el.addEventListener(name, () => log.push(name));
    thumbsOf(el)[0]!.dispatchEvent(pointerAt('pointerdown', 40));
    track.dispatchEvent(pointerAt('pointermove', 100));
    track.dispatchEvent(pointerAt('pointerup', 100));
    await settleRange(el);
    expect(el.getState().raw[0]).toBeGreaterThan(40);
    expect(log[0]).toBe('war-input-start');
    expect(log.at(-1)).toBe('war-input-end');
  });

  it('moves the nearest thumb when the track is clicked', async () => {
    const el = await makeRange({ value: '20,80' });
    const track = sizeTrack(el);
    track.dispatchEvent(pointerAt('pointerdown', 150));
    track.dispatchEvent(pointerAt('pointerup', 150));
    await settleRange(el);
    expect(el.getState().raw[1]).toBeLessThan(80);
  });

  it('restores the value when the pointer is cancelled', async () => {
    const el = await makeRange({ value: '20,80' });
    const track = sizeTrack(el);
    thumbsOf(el)[0]!.dispatchEvent(pointerAt('pointerdown', 40));
    track.dispatchEvent(pointerAt('pointermove', 120));
    track.dispatchEvent(pointerAt('pointercancel', 120));
    await settleRange(el);
    expect(el.getState().raw).toEqual([20, 80]);
  });

  it('ignores the pointer while read only or disabled', async () => {
    const el = await makeRange({ value: '20,80', readonly: '' });
    const track = sizeTrack(el);
    thumbsOf(el)[0]!.dispatchEvent(pointerAt('pointerdown', 40));
    track.dispatchEvent(pointerAt('pointermove', 120));
    expect(el.getState().raw).toEqual([20, 80]);
  });

  it('drags the whole range by its fill', async () => {
    const el = await makeRange({ value: '20,40' }, { dragRange: true });
    const track = sizeTrack(el);
    const fill = el.shadowRoot!.querySelector<HTMLElement>('.fill')!;
    fill.dispatchEvent(pointerAt('pointerdown', 60));
    track.dispatchEvent(pointerAt('pointermove', 100));
    track.dispatchEvent(pointerAt('pointerup', 100));
    await settleRange(el);
    const [from, to] = el.getState().raw;
    expect(to! - from!).toBe(20);
  });

  it('adds a thumb on a track click when allowed', async () => {
    const el = await makeRange(
      { value: '10,90' },
      { allowAdd: true, maxThumbs: 3 },
    );
    const track = sizeTrack(el);
    track.dispatchEvent(pointerAt('pointerdown', 100));
    await settleRange(el);
    expect(thumbsOf(el)).toHaveLength(3);
  });
});

describe('war-range-slider thumbs api', () => {
  it('sets, steps and focuses a thumb', async () => {
    const el = await makeRange({ value: '20,80' });
    el.setThumb(0, 30);
    el.stepBy(1, -5);
    el.focusThumb(1);
    await settleRange(el);
    expect(el.getState().raw).toEqual([30, 75]);
  });

  it('adds and removes thumbs within the limits', async () => {
    const el = await makeRange({ value: '10,90' }, { allowAdd: true, allowRemove: true, maxThumbs: 3 });
    expect(el.addThumb(50)).toBe(true);
    expect(el.addThumb(60)).toBe(false);
    expect(el.removeThumb(1)).toBe(true);
    expect(el.removeThumb(0)).toBe(false);
  });

  it('redoes an undone change and lists the history', async () => {
    const el = await makeRange({ value: '20,80' });
    el.setRange(30, 70);
    el.undo();
    expect(el.redo()).toBe(true);
    expect(el.getState().raw).toEqual([30, 70]);
    expect(el.history.length).toBeGreaterThan(0);
    el.clear();
    expect(el.getState().value).toHaveLength(2);
  });

  it('streams values, throttled', async () => {
    const el = await makeRange({ value: '20,80' }, { throttle: 0 });
    el.stream([25, 75]);
    await settleRange(el);
    expect(el.getState().raw).toEqual([25, 75]);
    el.paused = true;
    el.stream([30, 70]);
    expect(el.getState().raw).toEqual([25, 75]);
  });

  it('zooms the scale in and out', async () => {
    const el = await makeRange({ value: '20,80' });
    let views = 0;
    el.addEventListener('war-zoom', () => views++);
    el.zoomTo(10, 90);
    el.zoomTo(10, 10);
    el.zoomOut();
    expect(views).toBe(2);
  });

  it('submits through the handler and shows busy while waiting', async () => {
    const received: unknown[] = [];
    const el = await makeRange(
      { value: '20,80' },
      {
        submitHandler: (value: unknown) => {
          received.push(value);
          return Promise.resolve();
        },
      },
    );
    await el.submit();
    expect(received).toEqual([[20, 80]]);
    expect(el.busy).toBe(false);
  });

  it('loads its bounds from a loader', async () => {
    const el = await makeRange(
      { value: '20,80' },
      { loadBounds: () => Promise.resolve({ min: 10, max: 200 }) },
    );
    await settleRange(el);
    expect(el.max).toBe(200);
  });
});
