import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-pointer.js';
import type { WarColorPicker } from './war-color-picker.js';

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(
    el,
    {
      displayMode: 'inline',
      panels: ['area', 'hue', 'alpha'],
      defaultValue: 'hsl(210, 70%, 50%)',
    },
    props,
  );
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const slider = (el: WarColorPicker, panel = 'area') =>
  el.shadowRoot!.querySelector<HTMLElement>(
    `[data-panel="${panel}"] [role="slider"]`,
  )!;
function rect(node: HTMLElement, x = 0, y = 0, w = 200, h = 100) {
  vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
    x,
    y,
    left: x,
    top: y,
    width: w,
    height: h,
    right: x + w,
    bottom: y + h,
    toJSON: () => ({}),
  });
}
function ptr(
  target: EventTarget,
  type: string,
  x: number,
  y: number,
  extra: PointerEventInit = {},
) {
  const e = new PointerEvent(type, {
    pointerId: 1,
    clientX: x,
    clientY: y,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...extra,
  });
  target.dispatchEvent(e);
  return e;
}
/** The picker's private colour state, read and written directly by these pointer tests. */
const raw = (el: WarColorPicker) =>
  el as unknown as { color: { s: number; v: number; h: number; a: number } };
const sat = (el: WarColorPicker) => raw(el).color;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A11 pointer interaction', () => {
  it('F01 filters pointer types, eraser and secondary buttons and tracks the last type', async () => {
    const el = await mount({ pointerTypes: ['mouse', 'pen'] });
    const a = slider(el);
    rect(a);
    ptr(a, 'pointerdown', 100, 50, { pointerType: 'touch' });
    expect(el.isDragging).toBe(false);
    expect(el.lastPointerType).toBe('touch');
    ptr(a, 'pointerdown', 100, 50, { pointerType: 'pen', buttons: 32 });
    ptr(a, 'pointerdown', 100, 50, { pointerType: 'mouse', button: 2 });
    expect(el.isDragging).toBe(false);
    ptr(a, 'pointerdown', 100, 50, { pointerType: 'pen' });
    expect(sat(el).s).toBeCloseTo(50);
    expect(sat(el).v).toBeCloseTo(50);
    const move = vi.fn();
    el.addEventListener('value-input', move);
    ptr(document, 'pointermove', 150, 25, { pointerType: 'pen' });
    expect(sat(el).s).toBeCloseTo(75);
    const commit = vi.fn();
    el.onValueCommit = commit;
    ptr(document, 'pointerup', 150, 25, { pointerType: 'pen' });
    await Promise.resolve();
    expect(commit).toHaveBeenCalledTimes(1);
    expect(el.isDragging).toBe(false);
  });
  it('F01 ignores input when disabled', async () => {
    const el = await mount({ disabled: true });
    const a = slider(el);
    rect(a);
    ptr(a, 'pointerdown', 100, 50);
    expect(sat(el).s).not.toBeCloseTo(50);
  });
  it('F02 drags hue and alpha independently and clamps', async () => {
    const el = await mount();
    const hue = slider(el, 'hue');
    rect(hue);
    const before = { ...sat(el) };
    ptr(hue, 'pointerdown', 100, 50);
    expect(sat(el).h).toBeCloseTo(180);
    expect(sat(el).s).toBeCloseTo(before.s);
    ptr(document, 'pointermove', 900, 50);
    expect(sat(el).h).toBeLessThanOrEqual(360);
    ptr(document, 'pointerup', 900, 50);
    const alpha = slider(el, 'alpha');
    rect(alpha);
    ptr(alpha, 'pointerdown', 50, 0);
    expect(sat(el).a).toBeCloseTo(0.25);
    ptr(document, 'pointerup', 50, 0);
  });
  it('F03 captures the pointer unless capturePointer is false and ignores outside moves', async () => {
    const el = await mount();
    const a = slider(el);
    rect(a);
    const cap = vi.fn();
    a.setPointerCapture = cap;
    ptr(a, 'pointerdown', 10, 10);
    expect(cap).toHaveBeenCalledWith(1);
    ptr(document, 'pointermove', -500, -500);
    expect(sat(el).s).toBe(0);
    expect(sat(el).v).toBe(100);
    ptr(document, 'pointerup', -500, -500);
    el.capturePointer = false;
    const release = vi.fn();
    a.releasePointerCapture = release;
    ptr(a, 'pointerdown', 10, 10);
    expect(release).toHaveBeenCalled();
    ptr(document, 'pointermove', 100, 50);
    expect(sat(el).s).toBeCloseTo(5);
    ptr(document, 'pointerup', 10, 10);
  });
  it('F03 ends the drag when capture is lost', async () => {
    const el = await mount();
    const a = slider(el);
    rect(a);
    const cancel = vi.fn();
    el.onDragCancel = cancel;
    ptr(a, 'pointerdown', 10, 10);
    a.dispatchEvent(
      new PointerEvent('lostpointercapture', { pointerId: 1, bubbles: true }),
    );
    expect(cancel).toHaveBeenCalledWith(
      expect.objectContaining({ reason: 'lostpointercapture' }),
    );
    expect(el.isDragging).toBe(false);
  });
  it('F04 sets touch-action tokens and suppresses the thumb context menu', async () => {
    const el = await mount({ touchAction: 'pan-y', trackTouchAction: 'pan-y' });
    expect(el.style.getPropertyValue('--war-cp-touch-action')).toBe('pan-y');
    expect(
      el.shadowRoot!.querySelector('style[data-pointer]')!.textContent,
    ).toContain('touch-action:var(--war-cp-touch-action,none)');
    const thumb = slider(el).querySelector('.thumb')!;
    const menu = new Event('contextmenu', { bubbles: true, cancelable: true });
    thumb.dispatchEvent(menu);
    expect(menu.defaultPrevented).toBe(true);
    el.touchAction = undefined;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--war-cp-touch-action')).toBe('');
  });
  it('F05 supports jump, step and none for tracks and none for the area', async () => {
    const el = await mount({ trackClickBehavior: 'step', step: 10 });
    const hue = slider(el, 'hue');
    rect(hue);
    ptr(hue, 'pointerdown', 190, 50);
    expect(sat(el).h).toBeCloseTo(220);
    ptr(hue, 'pointerdown', 120, 50);
    expect(sat(el).h).toBeCloseTo(216);
    el.trackClickBehavior = 'none';
    ptr(hue, 'pointerdown', 10, 50);
    expect(sat(el).h).toBeCloseTo(216);
    el.areaClickBehavior = 'none';
    const a = slider(el);
    rect(a);
    const s0 = sat(el).s;
    ptr(a, 'pointerdown', 150, 50);
    expect(sat(el).s).toBe(s0);
    el.trackClickBehavior = 'jump';
    ptr(hue, 'pointerdown', 100, 50);
    expect(sat(el).h).toBeCloseTo(180);
    ptr(document, 'pointerup', 100, 50);
  });
  it('F05 keeps the grab offset when the thumb is pressed off-centre', async () => {
    const el = await mount();
    const a = slider(el);
    rect(a);
    const thumb = a.querySelector<HTMLElement>('.thumb')!;
    rect(thumb, 90, 40, 20, 20);
    const before = { ...sat(el) };
    ptr(thumb, 'pointerdown', 105, 55);
    expect(sat(el).s).toBeCloseTo(50);
    expect(before.s).not.toBe(50);
    ptr(document, 'pointermove', 125, 55);
    expect(sat(el).s).toBeCloseTo(60);
    ptr(document, 'pointerup', 125, 55);
  });
  it('F06 slows and speeds the drag with modifiers and ignores them when none', async () => {
    const el = await mount({
      fineAdjustModifier: 'shift',
      fineAdjustFactor: 0.1,
      coarseAdjustModifier: 'alt',
      coarseAdjustFactor: 2,
    });
    const a = slider(el);
    rect(a);
    ptr(a, 'pointerdown', 100, 50);
    ptr(document, 'pointermove', 120, 50, { shiftKey: true });
    expect(sat(el).s).toBeCloseTo(51);
    ptr(document, 'pointermove', 140, 50);
    expect(sat(el).s).toBeCloseTo(61);
    ptr(document, 'pointermove', 150, 50, { altKey: true });
    expect(sat(el).s).toBeCloseTo(71);
    ptr(document, 'pointerup', 150, 50, { altKey: true });
    el.fineAdjustModifier = 'none';
    ptr(a, 'pointerdown', 100, 50);
    ptr(document, 'pointermove', 120, 50, { shiftKey: true });
    expect(sat(el).s).toBeCloseTo(60);
    ptr(document, 'pointerup', 120, 50);
  });
  it('F07 maps fractional pointer positions and ignores pressure', async () => {
    const el = await mount();
    const a = slider(el);
    rect(a, 0, 0, 300, 100);
    ptr(a, 'pointerdown', 100.5, 50, { pressure: 0.1 });
    const first = sat(el).s;
    expect(first).toBeCloseTo(33.5);
    ptr(document, 'pointermove', 100.5, 50, { pressure: 0.9 });
    expect(sat(el).s).toBe(first);
    const out = el.pointerReadout(1);
    expect(out.raw.s).toBe(first);
    expect(out.rounded.s).toBe(Number(first.toFixed(1)));
    ptr(document, 'pointerup', 100.5, 50);
  });
  it('F08 adjusts by wheel only when enabled and lets the page scroll at the limits', async () => {
    const el = await mount({ wheelAdjust: false });
    const hue = slider(el, 'hue');
    const w = (dy: number, extra: WheelEventInit = {}) => {
      const e = new WheelEvent('wheel', {
        deltaY: dy,
        bubbles: true,
        composed: true,
        cancelable: true,
        ...extra,
      });
      hue.dispatchEvent(e);
      return e;
    };
    expect(w(-100).defaultPrevented).toBe(false);
    el.wheelAdjust = true;
    el.wheelStep = 5;
    const h0 = sat(el).h;
    expect(w(-100).defaultPrevented).toBe(true);
    expect(sat(el).h).toBe(h0 + 5);
    w(25);
    w(25);
    w(25);
    expect(sat(el).h).toBe(h0 + 5);
    w(25);
    expect(sat(el).h).toBe(h0);
    el.wheelRequiresFocus = true;
    expect(w(-100).defaultPrevented).toBe(false);
    el.wheelRequiresFocus = false;
    raw(el).color = { ...sat(el), h: 360 };
    expect(w(-100).defaultPrevented).toBe(false);
  });
  it('F08 supports line mode and horizontal axis', async () => {
    const el = await mount({ wheelAdjust: true, wheelAxis: 'horizontal' });
    const hue = slider(el, 'hue');
    const h0 = sat(el).h;
    hue.dispatchEvent(
      new WheelEvent('wheel', {
        deltaX: -3,
        deltaMode: 1,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    expect(sat(el).h).toBe(h0 + 1);
  });
  it('F09 emits drag lifecycle events and reverts on Escape without closing', async () => {
    const el = await mount();
    const a = slider(el);
    rect(a);
    const log: string[] = [];
    el.onDragStart = (d) => log.push(`start:${d.channel}:${d.pointerType}`);
    el.onDragMove = () => log.push('move');
    el.onDragEnd = () => log.push('end');
    el.onDragCancel = (d) => log.push(`cancel:${d.reason}`);
    ptr(a, 'pointerdown', 100, 50, { pointerType: 'pen' });
    ptr(document, 'pointermove', 110, 50, { pointerType: 'pen' });
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(log).toEqual(['start:area:pen', 'move', 'cancel:escape']);
    expect(sat(el).s).toBeCloseTo(82.35, 1);
    ptr(a, 'pointerdown', 100, 50);
    ptr(document, 'pointerup', 100, 50);
    await Promise.resolve();
    expect(log.slice(3)).toEqual(['start:area:mouse', 'end']);
  });
  it('F09 keeps the value when revertOnCancel is false', async () => {
    const el = await mount({ revertOnCancel: false });
    const a = slider(el);
    rect(a);
    ptr(a, 'pointerdown', 100, 50);
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(sat(el).s).toBeCloseTo(50);
    expect(el.isDragging).toBe(false);
  });
  it('F10 arbitrates between multiple pointers', async () => {
    const el = await mount({ pointerArbitration: 'primary-only' });
    const a = slider(el);
    rect(a);
    ptr(a, 'pointerdown', 100, 50, { pointerId: 2, isPrimary: false });
    expect(el.isDragging).toBe(false);
    ptr(a, 'pointerdown', 100, 50, { pointerId: 1, isPrimary: true });
    expect(el.isDragging).toBe(true);
    ptr(a, 'pointerdown', 20, 50, { pointerId: 2, isPrimary: false });
    ptr(document, 'pointermove', 20, 50, { pointerId: 2 });
    expect(sat(el).s).toBeCloseTo(50);
    ptr(document, 'pointerup', 100, 50, { pointerId: 1 });
    el.pointerArbitration = 'latest';
    ptr(a, 'pointerdown', 100, 50, { pointerId: 1 });
    ptr(a, 'pointerdown', 20, 50, { pointerId: 2 });
    ptr(document, 'pointermove', 40, 50, { pointerId: 2 });
    expect(sat(el).s).toBeCloseTo(20);
    ptr(document, 'pointerup', 40, 50, { pointerId: 2 });
    expect(el.isDragging).toBe(false);
  });
  it('F19 mirrors keyboard and tracks in RTL', async () => {
    const el = await mount({ dir: 'rtl' });
    await el.updateComplete;
    expect(el.hasAttribute('data-rtl-mirror')).toBe(true);
    const hue = slider(el, 'hue');
    const h0 = sat(el).h;
    hue.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        composed: true,
      }),
    );
    expect(sat(el).h).toBeLessThan(h0);
    el.mirrorTracksInRtl = false;
    await el.updateComplete;
    el.requestUpdate();
    await el.updateComplete;
    expect(el.hasAttribute('data-rtl-mirror')).toBe(false);
  });
});
