import { afterEach, describe, expect, it, vi } from 'vitest';
import { create, events, settle } from './select-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('WarSelect scroll policy', () => {
  it('SELE-A10-F16 closes on page scroll when asked', async () => {
    const el = await create({ options: ['A', 'B'], scrollBehavior: 'close' });
    const closed = events<{ reason: string }>(el, 'war-close');
    el.show();
    await settle(el);
    document.dispatchEvent(new Event('scroll'));
    await settle(el);
    expect(el.open).toBe(false);
    expect(closed[0]!.reason).toBe('scroll');
  });
  it('SELE-A10-F16 keeps open while repositioning', async () => {
    const el = await create({ options: ['A', 'B'] });
    el.show();
    await settle(el);
    document.dispatchEvent(new Event('scroll'));
    await settle(el);
    expect(el.open).toBe(true);
  });
  it('SELE-A10-F16 blocks wheel scrolling outside the list', async () => {
    const el = await create({ options: ['A', 'B'], scrollBehavior: 'block' });
    el.show();
    await settle(el);
    const wheel = new WheelEvent('wheel', { cancelable: true, bubbles: true });
    document.body.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(true);
  });
  it('SELE-A10-F17 closes when the trigger is clipped away', async () => {
    const host = document.createElement('div');
    host.setAttribute('data-host', '');
    host.style.cssText = 'overflow:auto;height:60px';
    document.body.append(host);
    const el = await create({ options: ['A'], hideWhenClipped: true });
    host.append(el);
    el.show();
    await settle(el);
    expect(el.open).toBe(true);
    const rect = (top: number, bottom: number) =>
      ({ top, bottom, left: 0, right: 100, width: 100, height: 30 }) as DOMRect;
    const spy = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        return this === host ? rect(0, 60) : rect(100, 130);
      });
    host.dispatchEvent(new Event('scroll'));
    await settle(el);
    spy.mockRestore();
    expect(el.open).toBe(false);
  });
});

describe('WarSelect panel API', () => {
  it('SELE-A10-F22 updatePosition is safe while closed and open', async () => {
    const el = await create({ options: ['A'] });
    expect(() => el.updatePosition()).not.toThrow();
    el.show();
    await settle(el);
    expect(() => el.updatePosition()).not.toThrow();
  });
});
