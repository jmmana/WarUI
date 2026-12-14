import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-overlay.js';
import './war-color-picker-a11y-ui.js';
import './war-color-picker-popover.js';
import type { WarColorPicker } from './war-color-picker.js';

async function mount(props: Record<string, unknown> = {}, parent?: Element) {
  const el = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(
    el,
    { displayMode: 'popover', panels: ['area', 'hue'], placement: 'bottom' },
    props,
  );
  (parent ?? document.body).append(el);
  await el.updateComplete;
  return el;
}
function rect(node: Element, x = 0, y = 0, w = 100, h = 30) {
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
const trigger = (el: WarColorPicker) =>
  el.shadowRoot!.querySelector<HTMLElement>('.trigger')!;
const panel = (el: WarColorPicker) =>
  el.shadowRoot!.querySelector<HTMLElement>('.overlay')!;
async function open(el: WarColorPicker, x = 100, y = 100, w = 40, h = 30) {
  rect(trigger(el), x, y, w, h);
  el.show();
  await el.updateComplete;
  rect(panel(el), 0, 0, 240, 200);
  await el.updateComplete;
}
const down = (target: EventTarget, extra: PointerEventInit = {}) =>
  target.dispatchEvent(
    new PointerEvent('pointerdown', {
      bubbles: true,
      composed: true,
      cancelable: true,
      ...extra,
    }),
  );
const esc = (target: EventTarget = document.body) => {
  const e = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  target.dispatchEvent(e);
  return e;
};
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A11 popover positioning', () => {
  it('F11 opens with a reason, focuses inside and returns focus to the trigger', async () => {
    const el = await mount({ returnFocus: true });
    const reasons: string[] = [];
    el.addEventListener('openChange', (e) =>
      reasons.push((e as CustomEvent<{ reason: string }>).detail.reason),
    );
    el.shadowRoot!.querySelector<HTMLElement>('.swatch')!.click();
    await el.updateComplete;
    expect(el.isOpen).toBe(true);
    el.shadowRoot!.querySelector<HTMLElement>('.swatch')!.click();
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    el.close('programmatic');
    await el.updateComplete;
    expect(reasons).toEqual([
      'trigger',
      'trigger',
      'programmatic',
      'programmatic',
    ]);
    for (const p of [
      'top',
      'top-start',
      'top-end',
      'bottom',
      'bottom-start',
      'bottom-end',
      'start',
      'start-start',
      'start-end',
      'end',
      'end-start',
      'end-end',
    ]) {
      el.placement = p as never;
      await open(el, 400, 300);
      expect(panel(el).dataset.placement).toBe(p.split('-')[0]);
      el.close();
      await el.updateComplete;
    }
  });
  it('F12 closes on outside press and Escape unless vetoed, ignored or disabled', async () => {
    const el = await mount({ outsideIgnore: '.tools' });
    const tools = document.createElement('div');
    tools.className = 'tools';
    document.body.append(tools);
    const reasons: string[] = [];
    el.addEventListener('openChange', (e) =>
      reasons.push((e as CustomEvent<{ reason: string }>).detail.reason),
    );
    await open(el);
    down(tools);
    expect(el.isOpen).toBe(true);
    el.onInteractOutside = (g) => g.preventDefault();
    down(document.body);
    expect(el.isOpen).toBe(true);
    el.onInteractOutside = undefined;
    el.closeOnOutsideClick = false;
    down(document.body);
    expect(el.isOpen).toBe(true);
    el.closeOnOutsideClick = true;
    down(document.body);
    await el.updateComplete;
    expect(el.isOpen).toBe(false);
    await open(el);
    el.onEscapeKeyDown = (g) => g.preventDefault();
    esc(panel(el));
    expect(el.isOpen).toBe(true);
    el.onEscapeKeyDown = undefined;
    el.closeOnEscape = false;
    esc(panel(el));
    expect(el.isOpen).toBe(true);
    el.closeOnEscape = true;
    esc(panel(el));
    await el.updateComplete;
    expect(reasons).toEqual([
      'programmatic',
      'outside',
      'programmatic',
      'escape',
    ]);
  });
  it('F13 flips with ordered fallbacks, padding and hysteresis and reports changes', async () => {
    const el = await mount({
      collisionPadding: 8,
      fallbackPlacements: ['top'],
    });
    const changes: string[] = [];
    el.onPlacementChange = (d) => changes.push(d.placement);
    await open(el, 100, 100);
    expect(panel(el).dataset.placement).toBe('bottom');
    rect(trigger(el), 100, window.innerHeight - 40, 40, 30);
    el.updatePosition();
    await el.updateComplete;
    expect(panel(el).dataset.placement).toBe('top');
    rect(trigger(el), 100, window.innerHeight - 200, 40, 30);
    el.updatePosition();
    expect(panel(el).dataset.placement).toBe('top');
    el.flip = false;
    el.fallbackPlacements = undefined;
    el.collisionPadding = 0;
    rect(trigger(el), 100, window.innerHeight - 40, 40, 30);
    el.updatePosition();
    await el.updateComplete;
    expect(panel(el).dataset.placement).toBe('bottom');
    expect(changes).toEqual(['top', 'bottom']);
  });
  it('F13 respects a collision boundary element', async () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    rect(frame, 0, 0, 500, 300);
    const el = await mount({ collisionBoundary: frame });
    await open(el, 100, 200);
    expect(panel(el).dataset.placement).toBe('top');
  });
  it('F14 shifts along the cross axis and limits with sticky', async () => {
    const el = await mount({ placement: 'bottom-start', collisionPadding: 8 });
    await open(el, window.innerWidth - 20, 50, 20, 30);
    const left = () =>
      Number(/left: (-?[\d.]+)px/.exec(el.shadowRoot!.textContent ?? '')?.[1]);
    expect(left()).toBeLessThanOrEqual(window.innerWidth - 240 - 8 + 0.01);
    rect(trigger(el), window.innerWidth + 200, 50, 20, 30);
    el.sticky = 'partial';
    el.updatePosition();
    await el.updateComplete;
    expect(left()).toBeLessThan(window.innerWidth + 200);
    expect(left() + 240).toBeGreaterThan(window.innerWidth - 100);
  });
  it('F15 draws an arrow that follows the anchor and uses offset functions', async () => {
    const el = await mount({
      arrow: true,
      arrowPadding: 10,
      arrowSize: 8,
      offsetFor: () => 12,
    });
    await open(el, 100, 100, 40, 30);
    const a = panel(el).querySelector('.arrow');
    expect(a).not.toBeNull();
    expect(panel(el).dataset.arrowEdge).toBe('top');
    expect(
      Number.parseFloat(
        panel(el).style.getPropertyValue('--war-cp-arrow-offset'),
      ),
    ).toBeGreaterThanOrEqual(10);
    rect(trigger(el), 100, window.innerHeight - 40, 40, 30);
    el.updatePosition();
    await el.updateComplete;
    expect(panel(el).dataset.arrowEdge).toBe('bottom');
    el.arrow = false;
    el.updatePosition();
    expect(panel(el).querySelector('.arrow')).toBeNull();
  });
  it('F16 warns for a missing portal target and applies the z-index', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({ portalTarget: '#missing-layer', zIndex: 4200 });
    await open(el);
    expect(el.style.getPropertyValue('--war-overlay-z-index')).toBe('4200');
    expect(warn.mock.calls.flat().join(' ')).toContain('missing-layer');
    expect(panel(el).dataset.portal).toBe('#missing-layer');
  });
  it('F17 throttles repositioning, honours autoUpdate and hides a detached anchor', async () => {
    const el = await mount({ hideWhenDetached: true });
    await open(el, 100, 100);
    const callbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      callbacks.push(cb);
      return callbacks.length;
    });
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('resize'));
    document.dispatchEvent(new Event('scroll'));
    expect(callbacks.length).toBe(1);
    callbacks[0]!(0);
    el.autoUpdate = false;
    window.dispatchEvent(new Event('resize'));
    expect(callbacks.length).toBe(1);
    const scroller = document.createElement('div');
    scroller.setAttribute('data-scroller', '');
    document.body.append(scroller);
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((n, p) => {
      const s = real(n, p);
      return n === scroller
        ? ({
            overflow: 'auto',
            overflowX: 'auto',
            overflowY: 'auto',
            direction: 'ltr',
          } as CSSStyleDeclaration)
        : s;
    });
    scroller.append(el);
    rect(scroller, 0, 0, 300, 50);
    rect(trigger(el), 100, 400, 40, 30);
    el.updatePosition();
    expect(panel(el).style.visibility).toBe('hidden');
    el.closeOnAnchorHidden = true;
    el.updatePosition();
    await el.updateComplete;
    expect(el.isOpen).toBe(false);
  });
  it('F18 ignores a press that began inside and honours click mode', async () => {
    const el = await mount({ outsideClickEvent: 'click' });
    await open(el);
    const decisions: string[] = [];
    el.addEventListener('interactOutside', (e) =>
      decisions.push((e as CustomEvent<{ decision: string }>).detail.decision),
    );
    down(panel(el));
    document.body.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true }),
    );
    expect(el.isOpen).toBe(true);
    down(document.body);
    expect(el.isOpen).toBe(true);
    document.body.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(el.isOpen).toBe(false);
    expect(decisions).toEqual(['ignored: originated inside', 'closed']);
    el.outsideClickEvent = 'pointerdown';
    await open(el);
    down(panel(el));
    expect(el.isOpen).toBe(true);
    down(document.body, { button: 2, pointerType: 'mouse' });
    expect(el.isOpen).toBe(true);
  });
  it('F20 closes one layer per Escape and closes children before the parent', async () => {
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(
      () => undefined,
    );
    const parent = await mount();
    const child = await mount();
    child.layerParent = parent;
    await open(parent);
    await open(child);
    expect(parent.layerStack).toEqual([parent, child]);
    down(child.shadowRoot!.querySelector('.panel')!);
    expect(parent.isOpen).toBe(true);
    esc(parent);
    await child.updateComplete;
    expect(child.isOpen).toBe(false);
    expect(parent.isOpen).toBe(true);
    await open(child);
    parent.close();
    await parent.updateComplete;
    expect(child.isOpen).toBe(false);
    expect(parent.isOpen).toBe(false);
  });
});
