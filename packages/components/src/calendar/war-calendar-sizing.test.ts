import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';
import { WarSizedCalendar, parseLength } from './war-calendar-sizing.js';

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  observed: Element[] = [];
  disconnected = false;
  constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }
  observe(target: Element): void {
    this.observed.push(target);
  }
  unobserve(): void {}
  disconnect(): void {
    this.disconnected = true;
  }
  trigger(): void {
    this.callback([], this as unknown as ResizeObserver);
  }
}

let host: HTMLElement;
let calendar: WarSizedCalendar | undefined;
let frames: FrameRequestCallback[] = [];
let override: { width: number; height: number } | undefined;
let chromeHeight = 0;

const runFrames = () => {
  const queue = frames;
  frames = [];
  queue.forEach((callback) => callback(0));
};

beforeEach(() => {
  frames = [];
  override = undefined;
  chromeHeight = 0;
  FakeResizeObserver.instances = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    frames[id - 1] = () => {};
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      let width = 0;
      let height = 0;
      if (this.dataset.region) {
        height = chromeHeight;
      } else if (override) {
        ({ width, height } = override);
      } else {
        width = Number.parseFloat(this.style.inlineSize) || 0;
        height = Number.parseFloat(this.style.blockSize) || 0;
      }
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: width,
        bottom: height,
        width,
        height,
        toJSON: () => ({}),
      } as DOMRect;
    },
  );
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  WarCalendar.development = false;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const rootOf = () => host.querySelector('.war-calendar') as HTMLElement;

describe('parseLength', () => {
  it('treats numbers as px and accepts CSS length strings', () => {
    expect(parseLength(600)).toBe('600px');
    expect(parseLength(0)).toBe('0px');
    expect(parseLength('40rem')).toBe('40rem');
    expect(parseLength(' 50% ')).toBe('50%');
    expect(parseLength('12.5px')).toBe('12.5px');
  });

  it('rejects negative, NaN, infinite and malformed values', () => {
    for (const bad of [-1, Number.NaN, Infinity, '-5px', '12', 'abc', '', null, {}]) {
      expect(parseLength(bad)).toBeNull();
    }
  });
});

describe('without a sizing option', () => {
  it('leaves the shell untouched', () => {
    calendar = new WarSizedCalendar(host, { showFooter: false });
    calendar.mount();
    expect(rootOf().style.inlineSize).toBe('');
    expect(rootOf().style.overflow).toBe('');
    expect(calendar.getRegionElement('footer')).toBeNull();
  });

  it('rejects an unknown sizing mode', () => {
    expect(() => new WarSizedCalendar(host, { sizing: 'huge' as 'fixed' })).toThrow(
      RangeError,
    );
  });
});

describe('CALE-A01-F04 fixed sizing', () => {
  it('applies the configured size, no root scroll and a scrolling body', () => {
    calendar = new WarSizedCalendar(host, { sizing: 'fixed', width: 600, height: '25rem' });
    calendar.mount();
    const root = rootOf();
    expect(root.style.inlineSize).toBe('600px');
    expect(root.style.blockSize).toBe('25rem');
    expect(root.style.overflow).toBe('hidden');
    expect(root.style.flex).toContain('none');
    const body = calendar.getRegionElement('body') as HTMLElement;
    expect(body.style.overflow).toBe('auto');
    expect(body.style.minBlockSize).toBe('0px');
    expect(body.style.flex).toBe('1 1 0%');
    expect((calendar.getRegionElement('header') as HTMLElement).style.flex).toBe('0 0 auto');
  });

  it('reapplies region styles after a region is rebuilt', () => {
    calendar = new WarSizedCalendar(host, { sizing: 'fixed', width: 300, height: 300 });
    calendar.mount();
    calendar.setOptions({ showFooter: false });
    calendar.flush();
    calendar.setOptions({ showFooter: true });
    calendar.flush();
    expect((calendar.getRegionElement('footer') as HTMLElement).style.flex).toBe('0 0 auto');
  });

  it('rejects invalid values, keeps the previous one and warns in development', () => {
    WarCalendar.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarSizedCalendar(host, { sizing: 'fixed', width: 600, height: 400 });
    calendar.mount();
    calendar.setOptions({ width: -5, height: Number.NaN });
    expect(rootOf().style.inlineSize).toBe('600px');
    expect(rootOf().style.blockSize).toBe('400px');
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('does not warn about invalid values outside development mode', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarSizedCalendar(host, { sizing: 'fixed', width: -1 });
    expect(warn).not.toHaveBeenCalled();
  });

  it('emits a single resize event per change and none when unchanged', () => {
    calendar = new WarSizedCalendar(host, { sizing: 'fixed', width: 600, height: 400 });
    calendar.mount();
    const events: unknown[] = [];
    calendar.on('resize', (detail) => events.push(detail));
    calendar.setOptions({ width: 300 });
    expect(events).toEqual([{ width: 300, height: 400 }]);
    calendar.setOptions({ width: 300 });
    expect(events).toHaveLength(1);
    calendar.setOptions({ width: 320, height: 450 });
    expect(events).toHaveLength(2);
    expect(events[1]).toEqual({ width: 320, height: 450 });
    calendar.setOptions({ width: -1 });
    expect(events).toHaveLength(2);
  });

  it('warns once in development mode when the height is below the chrome height', () => {
    WarCalendar.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    chromeHeight = 40;
    calendar = new WarSizedCalendar(host, { sizing: 'fixed', width: 300, height: 100 });
    calendar.mount();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toMatch(/smaller than the combined/);
    calendar.updateSize();
    expect(warn).toHaveBeenCalledTimes(1);
    calendar.setOptions({ height: 500 });
    calendar.setOptions({ height: 50 });
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('makes a scrollable body without focusable children a tab stop', () => {
    calendar = new WarSizedCalendar(host, { sizing: 'fixed', width: 300, height: 300 });
    calendar.mount();
    const body = calendar.getRegionElement('body') as HTMLElement;
    Object.defineProperty(body, 'scrollHeight', { configurable: true, value: 500 });
    Object.defineProperty(body, 'clientHeight', { configurable: true, value: 100 });
    calendar.updateSize();
    expect(body.getAttribute('tabindex')).toBe('0');
    body.append(document.createElement('button'));
    calendar.updateSize();
    expect(body.hasAttribute('tabindex')).toBe(false);
  });
});

describe('CALE-A01-F05 auto sizing', () => {
  it('lets the root grow without an inner scroll', () => {
    calendar = new WarSizedCalendar(host, { sizing: 'auto' });
    calendar.mount();
    const body = calendar.getRegionElement('body') as HTMLElement;
    expect(rootOf().style.blockSize).toBe('auto');
    expect(rootOf().style.overflow).toBe('visible');
    expect(body.style.overflow).toBe('visible');
    expect(body.style.flex).toBe('0 0 auto');
  });

  it('caps the height and scrolls the body when maxHeight is set, then releases it', () => {
    calendar = new WarSizedCalendar(host, { sizing: 'auto' });
    calendar.mount();
    const body = calendar.getRegionElement('body') as HTMLElement;
    calendar.setOptions({ maxHeight: '300px' });
    expect(rootOf().style.maxBlockSize).toBe('300px');
    expect(body.style.overflow).toBe('auto');
    expect(body.style.minBlockSize).toBe('0px');
    calendar.setOptions({ maxHeight: null });
    expect(rootOf().style.maxBlockSize).toBe('');
    expect(body.style.overflow).toBe('visible');
  });

  it('emits contentHeight only for real height changes, once per frame', () => {
    override = { width: 300, height: 100 };
    calendar = new WarSizedCalendar(host, { sizing: 'auto' });
    calendar.mount();
    const events: unknown[] = [];
    calendar.on('contentHeight', (detail) => events.push(detail));
    const observer = FakeResizeObserver.instances[0] as FakeResizeObserver;
    observer.trigger();
    runFrames();
    expect(events).toEqual([]);
    override = { width: 300, height: 150 };
    observer.trigger();
    observer.trigger();
    expect(frames).toHaveLength(1);
    runFrames();
    expect(events).toEqual([{ height: 150 }]);
    observer.trigger();
    runFrames();
    expect(events).toHaveLength(1);
  });
});

describe('CALE-A01-F06 fill sizing', () => {
  it('fills the parent content box and observes the parent', () => {
    calendar = new WarSizedCalendar(host, { sizing: 'fill' });
    calendar.mount();
    expect(rootOf().style.inlineSize).toBe('100%');
    expect(rootOf().style.blockSize).toBe('100%');
    expect(rootOf().style.minBlockSize).toBe('0px');
    expect(FakeResizeObserver.instances[0]?.observed).toContain(host);
  });

  it('warns once in development mode when the parent has zero height at mount', () => {
    WarCalendar.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarSizedCalendar(host, { sizing: 'fill' });
    calendar.mount();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toMatch(/zero height/);
  });

  it('does not warn when the parent has height or outside development mode', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarSizedCalendar(host, { sizing: 'fill' });
    calendar.mount();
    calendar.unmount();
    WarCalendar.development = true;
    Object.defineProperty(host, 'clientHeight', { configurable: true, value: 300 });
    calendar.mount();
    expect(warn).not.toHaveBeenCalled();
  });

  it('coalesces resize notifications to one pass per animation frame', () => {
    override = { width: 400, height: 300 };
    calendar = new WarSizedCalendar(host, { sizing: 'fill' });
    calendar.mount();
    const events: unknown[] = [];
    calendar.on('resize', (detail) => events.push(detail));
    const observer = FakeResizeObserver.instances[0] as FakeResizeObserver;
    override = { width: 400, height: 310 };
    observer.trigger();
    observer.trigger();
    observer.trigger();
    expect(frames).toHaveLength(1);
    runFrames();
    expect(events).toEqual([{ width: 400, height: 310 }]);
    observer.trigger();
    runFrames();
    expect(events).toHaveLength(1);
  });

  it('reports a collapse to 0x0 and the restore', () => {
    override = { width: 400, height: 300 };
    calendar = new WarSizedCalendar(host, { sizing: 'fill' });
    calendar.mount();
    const events: unknown[] = [];
    calendar.on('resize', (detail) => events.push(detail));
    override = { width: 0, height: 0 };
    calendar.updateSize();
    override = { width: 400, height: 300 };
    calendar.updateSize();
    expect(events).toEqual([
      { width: 0, height: 0 },
      { width: 400, height: 300 },
    ]);
  });

  it('disconnects the observer and drops pending work on unmount', () => {
    override = { width: 400, height: 300 };
    calendar = new WarSizedCalendar(host, { sizing: 'fill' });
    calendar.mount();
    const events: unknown[] = [];
    calendar.on('resize', (detail) => events.push(detail));
    const observer = FakeResizeObserver.instances[0] as FakeResizeObserver;
    override = { width: 500, height: 300 };
    observer.trigger();
    calendar.unmount();
    runFrames();
    expect(observer.disconnected).toBe(true);
    expect(events).toEqual([]);
  });
});