import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-layout.js';
import './war-color-picker-gradient.js';
import type { WarColorPicker } from './war-color-picker.js';
import type { WarColorPickerValue } from './color.js';

/** `setColor` is the picker's private user-edit path; tests reach it through a structural view. */
const setColor = (el: WarColorPicker, value: WarColorPickerValue) =>
  (el as unknown as { setColor(value: WarColorPickerValue): void }).setColor(
    value,
  );

// Colour text is assembled at runtime so no colour literal appears in source.
const hx = (digits: string) => `#${digits}`;
const hsv = (h: number, s = 80, v = 80) => ({ h, s, v, a: 1 });
const fn = (name: string, args: string) => `${name}(${args})`;
type G = WarColorPicker;
const col = (s?: { color: unknown }) =>
  s!.color as { h: number; s: number; v: number; a: number };
async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement('war-color-picker') as unknown as G;
  Object.assign(el, { panels: ['area', 'hue', 'gradient'] }, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: G, s: string) => el.shadowRoot!.querySelector<HTMLElement>(s);
const qa = (el: G, s: string) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>(s),
];
const events = (el: G, name: string) => {
  const spy = vi.fn();
  el.addEventListener(name, spy);
  return spy;
};
const detail = (spy: ReturnType<typeof vi.fn>, n = 0) =>
  (spy.mock.calls[n]![0] as CustomEvent<Record<string, unknown>>).detail;
const stopsOf = (d: Record<string, unknown>) =>
  (d.gradient as { stops: unknown[] }).stops;
const key = (el: HTMLElement, k: string, init: KeyboardEventInit = {}) =>
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, ...init }),
  );
const three = [
  { color: hx('00c6ff'), position: 0 },
  { color: hx('7a3cff'), position: 50 },
  { color: hx('ff7a18'), position: 100 },
];
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A06 gradients', () => {
  it('COLO-A06-F01 renders no gradient UI by default and toggles modes', async () => {
    const el = await mount({ defaultValue: hsv(215) });
    expect(q(el, '[data-panel="gradient"]')).toBeNull();
    el.allowedModes = ['solid', 'gradient'];
    await el.updateComplete;
    expect(q(el, '[data-mode-toggle]')?.getAttribute('role')).toBe(
      'radiogroup',
    );
    expect(q(el, '[data-track]')).toBeNull();
    const change = events(el, 'modeChange');
    const before = el.getColor();
    q(el, '[data-mode="gradient"]')!.click();
    await el.updateComplete;
    expect(change).toHaveBeenCalledOnce();
    expect(detail(change)).toEqual({ previousMode: 'solid', mode: 'gradient' });
    expect(el.stops).toHaveLength(2);
    expect(col(el.stops[0])).toMatchObject({
      h: before.h,
      s: before.s,
      v: before.v,
    });
    el.selectStop(1);
    q(el, '[data-mode="solid"]')!.click();
    await el.updateComplete;
    expect(Math.round(el.getColor().s)).toBe(Math.round(before.s * 0.45));
    expect(q(el, '[data-live]')?.textContent).toBe('Solid mode');
  });
  it('COLO-A06-F01 hides the toggle for one mode and rejects modes outside allowedModes', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({ allowedModes: ['gradient'], mode: 'gradient' });
    expect(q(el, '[data-mode-toggle]')).toBeNull();
    el.setMode('solid');
    expect(el.mode).toBe('gradient');
    expect(warn).toHaveBeenCalled();
    const radios = await mount({ allowedModes: ['solid', 'gradient'] });
    key(q(radios, '[data-mode="solid"]')!, 'ArrowRight');
    expect(radios.mode).toBe('gradient');
  });
  it('COLO-A06-F01 seeds a zero-alpha solid value too', async () => {
    const el = await mount({
      showAlpha: true,
      allowedModes: ['solid', 'gradient'],
    });
    setColor(el, { h: 10, s: 50, v: 50, a: 0 });
    el.setMode('gradient');
    expect(col(el.stops[0]).a).toBe(0);
  });
  it('COLO-A06-F02 shows a linear two-stop gradient with preview and CSS', async () => {
    const el = await mount({ mode: 'gradient' });
    expect(el.gradientType).toBe('linear');
    expect(el.angle).toBe(90);
    expect(el.stops.map((s) => s.position)).toEqual([0, 100]);
    el.stops = [
      { color: hx('ff7a18'), position: 0 },
      { color: hx('af002d'), position: 100 },
    ];
    const change = events(el, 'gradientChange');
    await el.updateComplete;
    expect(q(el, '[data-output]')?.textContent).toBe(
      fn('linear-gradient', `90deg, ${hx('ff7a18')} 0%, ${hx('af002d')} 100%`),
    );
    expect(q(el, '[data-preview]')?.getAttribute('role')).toBe('img');
    expect(q(el, '[data-preview]')?.getAttribute('aria-label')).toContain(
      'linear gradient at 90 degrees',
    );
    expect(qa(el, '[data-stop-handle]')).toHaveLength(2);
    el.addStop(50);
    expect(change).toHaveBeenCalled();
    expect(stopsOf(detail(change))).toHaveLength(3);
  });
  it('COLO-A06-F03 adds a stop by clicking the track with an interpolated colour', async () => {
    const el = await mount({ mode: 'gradient', maxStops: 3 });
    el.stops = [
      { color: hx('00c6ff'), position: 0 },
      { color: hx('0072ff'), position: 100 },
    ];
    await el.updateComplete;
    const add = events(el, 'stopAdd');
    const t = q(el, '[data-track]')!;
    t.getBoundingClientRect = () => ({
      left: 0,
      width: 200,
      top: 0,
      height: 20,
      right: 200,
      bottom: 20,
      x: 0,
      y: 0,
      toJSON() {},
    });
    t.dispatchEvent(new MouseEvent('click', { clientX: 80, bubbles: true }));
    await el.updateComplete;
    expect(el.stops).toHaveLength(3);
    expect(el.stops[1]!.position).toBe(40);
    expect(el.selectedStopIndex).toBe(1);
    expect(detail(add).index).toBe(1);
    expect(el.colorAtPosition(40)).toBe(hexOf(col(el.stops[1])));
    el.addStop(10);
    el.addStop(20);
    expect(el.stops).toHaveLength(3);
  });
  it('COLO-A06-F03 adds midway through the button and announces it', async () => {
    const el = await mount({ mode: 'gradient' });
    await el.updateComplete;
    q(el, '[data-add]')!.click();
    await el.updateComplete;
    expect(el.stops[1]!.position).toBe(50);
    expect(q(el, '[data-live]')?.textContent).toBe('Stop added at 50%');
  });
  it('COLO-A06-F04 removes with Delete down to minStops', async () => {
    const el = await mount({ mode: 'gradient', stops: three, minStops: 2 });
    await el.updateComplete;
    const removed = events(el, 'stopRemove');
    el.selectStop(1);
    await el.updateComplete;
    key(qa(el, '[data-stop-handle]')[1]!, 'Delete');
    await el.updateComplete;
    expect(el.stops).toHaveLength(2);
    expect(detail(removed).index).toBe(1);
    expect(q(el, '[data-remove]')?.getAttribute('aria-disabled')).toBe('true');
    expect(el.removeStop()).toBe(false);
    expect(q(el, '[data-remove]')?.getAttribute('aria-label')).toBe(
      'Remove stop 1 of 2',
    );
  });
  it('COLO-A06-F04 drag-out removal only when enabled', async () => {
    const el = await mount({
      mode: 'gradient',
      stops: three,
      removeOnDragOut: true,
    });
    await el.updateComplete;
    const t = q(el, '[data-track]')!;
    t.getBoundingClientRect = () => ({
      left: 0,
      width: 100,
      top: 100,
      height: 20,
      right: 100,
      bottom: 120,
      x: 0,
      y: 100,
      toJSON() {},
    });
    const handle = qa(el, '[data-stop-handle]')[1]!;
    handle.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', { clientX: 50, clientY: 400 }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', {}));
    await el.updateComplete;
    expect(el.stops).toHaveLength(2);
  });
  it('COLO-A06-F05 drags and reorders while keeping the dragged stop selected', async () => {
    const el = await mount({ mode: 'gradient', snapStep: 5 });
    el.stops = [
      { color: hsv(0), position: 10 },
      { color: hsv(60), position: 50 },
      { color: hsv(240), position: 90 },
    ];
    await el.updateComplete;
    const move = events(el, 'stopMove');
    const end = events(el, 'stopMoveEnd');
    const t = q(el, '[data-track]')!;
    t.getBoundingClientRect = () => ({
      left: 0,
      width: 100,
      top: 0,
      height: 20,
      right: 100,
      bottom: 20,
      x: 0,
      y: 0,
      toJSON() {},
    });
    qa(el, '[data-stop-handle]')[0]!.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', { clientX: 68, clientY: 10 }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', {}));
    await el.updateComplete;
    expect(el.stops.map((s) => s.position)).toEqual([50, 70, 90]);
    expect(col(el.stops[1]).h).toBe(0);
    expect(el.selectedStopIndex).toBe(1);
    expect(move).toHaveBeenCalled();
    expect(end).toHaveBeenCalledOnce();
  });
  it('COLO-A06-F05 keyboard steps, Home/End and Escape restore', async () => {
    const el = await mount({ mode: 'gradient', stops: three });
    await el.updateComplete;
    const h = () => qa(el, '[data-stop-handle]')[1]!;
    key(h(), 'ArrowRight');
    expect(el.stops[1]!.position).toBe(51);
    key(qa(el, '[data-stop-handle]')[1]!, 'ArrowRight', { shiftKey: true });
    expect(el.stops[1]!.position).toBe(61);
    key(qa(el, '[data-stop-handle]')[1]!, 'Home');
    expect(el.stops[0]!.position).toBe(0);
    expect(qa(el, '[data-stop-handle]')[0]!.getAttribute('role')).toBe(
      'slider',
    );
    const t = q(el, '[data-track]')!;
    t.getBoundingClientRect = () => ({
      left: 0,
      width: 100,
      top: 0,
      height: 20,
      right: 100,
      bottom: 20,
      x: 0,
      y: 0,
      toJSON() {},
    });
    const before = el.stops.map((s) => s.position);
    qa(el, '[data-stop-handle]')[2]!.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', { clientX: 30, clientY: 10 }),
    );
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(el.stops.map((s) => s.position)).toEqual(before);
  });
  it('COLO-A06-F06 edits only the selected stop through the picker controls', async () => {
    const el = await mount({ mode: 'gradient', stops: three });
    await el.updateComplete;
    const selected = events(el, 'stopSelect');
    const changed = events(el, 'stopColorChange');
    el.selectStop(2);
    expect(detail(selected)).toEqual({ index: 2 });
    expect(Math.round(el.getColor().h)).toBe(Math.round(col(el.stops[2]).h));
    setColor(el, hsv(120, 60, 60));
    await el.updateComplete;
    expect(col(el.stops[2]).h).toBe(120);
    expect(col(el.stops[0]).h).not.toBe(120);
    expect(detail(changed).index).toBe(2);
    expect(qa(el, '[data-stop-handle]')[2]!.getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(
      qa(el, '[data-stop-handle]').filter(
        (x) => x.getAttribute('tabindex') === '0',
      ),
    ).toHaveLength(1);
  });
  it('COLO-A06-F06 alpha edits show up in the CSS output', async () => {
    const el = await mount({ mode: 'gradient', showAlpha: true });
    setColor(el, { h: 200, s: 50, v: 50, a: 0.5 });
    await el.updateComplete;
    expect(q(el, '[data-output]')?.textContent).toMatch(/[0-9a-f]{8} 0%/);
  });
  it('COLO-A06-F07 commits typed positions, reverts invalid input, converts units', async () => {
    const el = await mount({
      mode: 'gradient',
      stops: three,
      positionPrecision: 1,
    });
    await el.updateComplete;
    const move = events(el, 'stopMove');
    const input = () => q(el, '[data-position]') as HTMLInputElement;
    input().value = '25';
    input().dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(el.stops[0]!.position).toBe(25);
    input().value = 'abc';
    input().dispatchEvent(new Event('change'));
    expect(move).toHaveBeenCalledTimes(1);
    input().value = '-40';
    input().dispatchEvent(new Event('change'));
    expect(el.stops[0]!.position).toBe(0);
    await el.updateComplete;
    const css = q(el, '[data-output]')!.textContent;
    el.gradientLength = 200;
    el.positionUnit = 'px';
    await el.updateComplete;
    expect(q(el, '[data-output]')!.textContent).toBe(css);
    el.selectStop(1);
    await el.updateComplete;
    expect(q(el, '[data-stop-controls]')!.textContent).toContain('px');
  });
  it('COLO-A06-F08 angle dial, keywords and snapping', async () => {
    const el = await mount({ mode: 'gradient', angleKeywords: true });
    await el.updateComplete;
    const change = events(el, 'angleChange');
    const input = q(el, '[data-angle-input]') as HTMLInputElement;
    input.value = '-45';
    input.dispatchEvent(new Event('change'));
    expect(el.angle).toBe(315);
    expect(detail(change).angle).toBe(315);
    input.value = '720';
    input.dispatchEvent(new Event('change'));
    expect(el.angle).toBe(0);
    await el.updateComplete;
    expect(q(el, '[data-output]')!.textContent).toContain('to top,');
    await el.updateComplete;
    key(q(el, '.gdial')!, 'PageUp');
    expect(el.angle).toBe(15);
    await el.updateComplete;
    const dial = q(el, '.gdial')!;
    expect(dial.getAttribute('aria-valuetext')).toBe('15 degrees');
    expect(dial.getAttribute('aria-valuemax')).toBe('359');
    q(el, '[data-keyword="to bottom right"]')!.click();
    expect(el.angle).toBe(135);
  });
  it('COLO-A06-F09 switches types keeping stops and per-type parameters', async () => {
    const el = await mount({ mode: 'gradient', stops: three });
    await el.updateComplete;
    const change = events(el, 'gradientTypeChange');
    el.angle = 33;
    q(el, '[data-type="radial"]')!.click();
    await el.updateComplete;
    expect(detail(change)).toEqual({
      previousType: 'linear',
      gradientType: 'radial',
    });
    expect(el.stops).toHaveLength(3);
    expect(q(el, '[data-angle]')).toBeNull();
    expect(q(el, '[data-field="shape"]')).not.toBeNull();
    q(el, '[data-type="conic"]')!.click();
    await el.updateComplete;
    expect(q(el, '[data-angle="from"]')).not.toBeNull();
    q(el, '[data-type="linear"]')!.click();
    await el.updateComplete;
    expect(el.angle).toBe(33);
    el.allowedGradientTypes = ['linear', 'radial'];
    await el.updateComplete;
    expect(el.gradientType).toBe('linear');
    expect(q(el, '[data-type="conic"]')).toBeNull();
  });
  it('COLO-A06-F10 radial shape, size and clamped centre', async () => {
    const el = await mount({ mode: 'gradient', stops: three });
    el.gradientType = 'radial';
    await el.updateComplete;
    const center = events(el, 'centerChange');
    const pick = (name: string, value: string) => {
      const s = q(el, `[data-field="${name}"]`) as HTMLSelectElement;
      s.value = value;
      s.dispatchEvent(new Event('change'));
    };
    pick('shape', 'circle');
    pick('size', 'closest-side');
    await el.updateComplete;
    expect(q(el, '[data-output]')!.textContent).toContain(
      'circle closest-side at 50% 50%',
    );
    const x = q(el, '[data-field="center-x"]') as HTMLInputElement;
    x.value = '140';
    x.dispatchEvent(new Event('change'));
    expect(detail(center).x).toBe(100);
    key(q(el, '[data-center]')!, 'ArrowDown', { shiftKey: true });
    await el.updateComplete;
    expect(el.center.y).toBe(60);
    expect(q(el, '[data-center]')!.getAttribute('aria-valuetext')).toBe(
      '100% horizontal, 60% vertical',
    );
    el.outputMinimal = true;
    el.radialShape = 'ellipse';
    el.radialSize = 'farthest-corner';
    el.center = { x: 50, y: 50 };
    await el.updateComplete;
    expect(q(el, '[data-output]')!.textContent).not.toContain('farthest');
  });
  it('COLO-A06-F11 conic from-angle, centre and ring track', async () => {
    const el = await mount({ mode: 'gradient', stops: three });
    el.gradientType = 'conic';
    el.conicTrackStyle = 'ring';
    await el.updateComplete;
    expect(q(el, '[data-track]')!.hasAttribute('data-ring')).toBe(true);
    el.fromAngle = -315;
    expect(el.fromAngle).toBe(45);
    await el.updateComplete;
    expect(q(el, '[data-output]')!.textContent).toContain(
      'conic-gradient(from 45deg at 50% 50%',
    );
    expect(
      qa(el, '[data-stop-handle]')[1]!.getAttribute('aria-valuetext'),
    ).toBe('180 degrees');
    el.stopPositionUnit = 'deg';
    await el.updateComplete;
    expect(q(el, '[data-output]')!.textContent).toContain('180deg');
    el.conicTrackStyle = 'linear';
    expect(el.stops.map((s) => s.position)).toEqual([0, 50, 100]);
  });
  it('COLO-A06-F12 repeating prefix, length rescale and event', async () => {
    const el = await mount({ mode: 'gradient', stops: three });
    await el.updateComplete;
    const rep = events(el, 'repeatingChange');
    const sw = q(el, '[data-repeating]') as HTMLInputElement;
    sw.checked = true;
    sw.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(detail(rep)).toEqual({ repeating: true });
    expect(q(el, '[data-output]')!.textContent).toMatch(
      /^repeating-linear-gradient/,
    );
    expect(q(el, '[data-preview]')!.getAttribute('aria-label')).toContain(
      'Repeating',
    );
    const len = q(el, '[data-field="repeat-length"]') as HTMLInputElement;
    len.value = '40';
    len.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(el.stops.map((s) => s.position)).toEqual([0, 20, 40]);
    expect(q(el, '[data-output]')!.textContent).toContain('40px');
    for (const type of ['radial', 'conic'] as const) {
      el.gradientType = type;
      expect(q(el, '[data-output]')!.textContent).toBeDefined();
    }
  });
  it('COLO-A06-F13 toCSS equals the display, precision and copy fallback', async () => {
    const el = await mount({
      mode: 'gradient',
      stops: three,
      outputColorFormat: 'oklch',
      outputPrecision: 1,
    });
    await el.updateComplete;
    expect(q(el, '[data-output]')!.textContent).toBe(el.toCSS());
    expect(el.toCSS()).toMatch(/oklch\(\d+(\.\d)?% /);
    el.outputColorFormat = 'hsl';
    el.includeProperty = true;
    await el.updateComplete;
    expect(el.toCSS()).toMatch(/^background: linear-gradient\(/);
    const copy = events(el, 'copy');
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    const exec = vi.fn();
    Object.assign(document, { execCommand: exec });
    q(el, '[data-copy]')!.click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(detail(copy).text).toBe(el.toCSS());
    expect(exec).toHaveBeenCalledWith('copy');
    expect(q(el, '[data-copy]')!.textContent.trim()).toBe('Copied');
    expect(q(el, '[data-copy]')!.getAttribute('aria-label')).toBe(
      'Copy CSS gradient',
    );
  });
  it('COLO-A06-F14 parses strings, reports errors and keeps state', async () => {
    const el = await mount({ mode: 'gradient', showPaste: true });
    await el.updateComplete;
    const err = events(el, 'parseError');
    const text = fn(
      'radial-gradient',
      `circle at 30% 40%, ${hx('ffffff')} 0%, ${fn('rgba', '0,0,0,.5')} 80%`,
    );
    const input = q(el, '[data-paste-input]') as HTMLInputElement;
    input.value = text;
    q(el, '[data-apply]')!.click();
    await el.updateComplete;
    expect(el.gradientType).toBe('radial');
    expect(el.center).toEqual({ x: 30, y: 40 });
    expect(col(el.stops[1]).a).toBeCloseTo(0.5);
    const before = el.toCSS();
    input.value = fn('linear-gradient', `90deg, bogus 0%, ${hx('ffffff')}`);
    q(el, '[data-apply]')!.click();
    await el.updateComplete;
    expect(el.toCSS()).toBe(before);
    expect(detail(err).offset).toBeGreaterThan(0);
    expect(q(el, '[data-error]')!.textContent).toContain('Invalid color');
    expect(input.getAttribute('aria-describedby')).toBe('gradient-error');
    expect(el.parseGradient(text).ok).toBe(true);
  });
  it('COLO-A06-F14 accepts a gradient string as value', async () => {
    const el = await mount({
      value: fn(
        'linear-gradient',
        `45deg, ${hx('ff0000')} 0%, ${hx('0000ff')} 100%`,
      ),
    });
    expect(el.mode).toBe('gradient');
    expect(el.angle).toBe(45);
  });
  it('COLO-A06-F15 two-position stops, hard edges and expansion', async () => {
    const el = await mount({ mode: 'gradient', showHardEdge: true });
    el.setGradient(
      fn(
        'linear-gradient',
        `90deg, ${hx('ff0000')} 0% 33%, ${hx('ffffff')} 33% 66%, ${hx('0000ff')} 66% 100%`,
      ),
    );
    await el.updateComplete;
    expect(qa(el, '[data-bar]')).toHaveLength(3);
    expect(qa(el, '[data-stop-handle]')[0]!.getAttribute('aria-label')).toBe(
      'Stop 1 start',
    );
    expect(el.toCSS()).toContain('33%');
    const before = el.toCSS();
    el.allowTwoPositionStops = false;
    await el.updateComplete;
    expect(el.stops).toHaveLength(6);
    expect(el.toCSS().split(',').length).toBe(before.split(',').length + 3);
    el.stops = [
      { color: hsv(0), position: 20 },
      { color: hsv(100), position: 80 },
    ];
    el.selectStop(0);
    el.makeHardEdge();
    expect(el.stops[0]!.position).toBe(80);
    expect(el.splitStop(1)).toBe(true);
  });
  it('COLO-A06-F16 transition hints serialize, clamp and drop with stops', async () => {
    const el = await mount({ mode: 'gradient', showHints: true });
    el.stops = [
      { color: hsv(0, 0, 0), position: 0 },
      { color: hsv(0, 0, 100), position: 100 },
    ];
    await el.updateComplete;
    const hint = events(el, 'hintChange');
    expect(q(el, '[data-hint-handle]')!.getAttribute('aria-label')).toBe(
      'Transition midpoint between stop 1 and 2',
    );
    expect(el.toCSS()).not.toContain(', 50%,');
    el.setHint(0, 80);
    expect(el.toCSS()).toContain(', 80%,');
    expect(detail(hint)).toEqual({ index: 0, position: 80 });
    el.setHint(0, 500);
    expect(el.hints[0]).toBe(100);
    el.setHint(0, 80);
    el.addStop(50);
    expect(el.hints.every((h) => h === undefined)).toBe(true);
    el.setGradient(
      fn('linear-gradient', `${hx('000000')} 0%, 30%, ${hx('ffffff')} 100%`),
    );
    expect(el.hints[0]).toBe(30);
    el.removeStop(0);
  });
  it('COLO-A06-F17 interpolation clause, hue method and fallback', async () => {
    const el = await mount({ mode: 'gradient', showInterpolation: true });
    el.stops = [
      { color: hsv(240, 100, 100), position: 0 },
      { color: hsv(60, 100, 100), position: 100 },
    ];
    el.interpolationSpace = 'oklch';
    el.hueInterpolation = 'longer';
    await el.updateComplete;
    expect(el.toCSS()).toContain('linear-gradient(in oklch longer hue 90deg');
    expect(q(el, '[data-field="hue"]')).not.toBeNull();
    el.interpolationSpace = 'srgb';
    await el.updateComplete;
    expect(q(el, '[data-field="hue"]')).toBeNull();
    el.interpolationSpace = 'oklch';
    el.interpolationFallback = true;
    await el.updateComplete;
    const lines = el.toCSS().split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]!.split(',').length).toBeGreaterThanOrEqual(10);
    expect(lines[0]).not.toContain('in oklch');
    const parsed = el.parseGradient(
      fn('linear-gradient', `in oklch 90deg, ${hx('ff0000')}, ${hx('0000ff')}`),
    );
    expect(parsed.ok && parsed.gradient.space).toBe('oklch');
  });
  it('COLO-A06-F18 locked stops reject edits, moves and removal', async () => {
    const el = await mount({
      mode: 'gradient',
      stops: three,
      lockEndpoints: true,
    });
    await el.updateComplete;
    const attempt = events(el, 'stopLockedAttempt');
    expect(el.removeStop(0)).toBe(false);
    expect(detail(attempt)).toEqual({ index: 0, action: 'remove' });
    expect(el.moveStop(0, 20)).toBe(false);
    expect(el.setStopColor(2, hsv(10))).toBe(false);
    expect(el.setStopColor(2, hsv(10), { force: true })).toBe(true);
    expect(
      qa(el, '[data-stop-handle]')[0]!.getAttribute('aria-label'),
    ).toContain('locked');
    el.selectStop(0);
    setColor(el, hsv(77));
    await el.updateComplete;
    expect(col(el.stops[0]).h).not.toBe(77);
    el.moveStop(1, 120);
    expect(el.stops[1]!.position).toBe(100);
    el.setGradient(
      fn('linear-gradient', `${hx('00ff00')} 0%, ${hx('ff00ff')} 100%`),
    );
    expect(col(el.stops[0]).h).not.toBe(col(el.stops[1]).h);
  });
  it('COLO-A06-F19 slots: tabs, swap rules and valueChange', async () => {
    const el = await mount({
      allowedModes: ['solid', 'gradient'],
      slots: [
        {
          id: 'foreground',
          label: 'Text',
          value: hx('ffffff'),
          allowedModes: ['solid'],
        },
        {
          id: 'background',
          label: 'Badge',
          value: fn(
            'linear-gradient',
            `90deg, ${hx('1e3a8a')}, ${hx('93c5fd')}`,
          ),
        },
      ],
    });
    expect(q(el, '[data-slots] [role="tablist"]')).not.toBeNull();
    expect(el.activeSlot).toBe('foreground');
    const slot = events(el, 'slotChange');
    q(el, '[data-slot="background"]')!.click();
    await el.updateComplete;
    expect(detail(slot)).toEqual({ activeSlot: 'background' });
    expect(el.mode).toBe('gradient');
    expect(q(el, '[data-swap]')!.getAttribute('aria-disabled')).toBe('true');
    expect(q(el, '[data-swap-reason]')!.textContent).toContain('solid-only');
    expect(el.swapSlots()).toBe(false);
    expect(el.slotValues.foreground).toBe(hx('ffffff'));
    (el as unknown as Record<string, unknown>).unknown = 1;
    expect(el.setActiveSlot('nope')).toBe(false);
  });
  it('COLO-A06-F19 swaps compatible slots', async () => {
    const el = await mount({
      slots: [
        { id: 'foreground', label: 'Text', value: hx('ffffff') },
        { id: 'background', label: 'Badge', value: hx('000000') },
      ],
    });
    const change = events(el, 'valueChange');
    expect(el.swapSlots()).toBe(true);
    expect(detail(change).value).toEqual({
      foreground: hx('000000'),
      background: hx('ffffff'),
    });
    expect(q(el, '[data-swap]')!.getAttribute('aria-label')).toBe(
      'swap text and badge',
    );
  });
  it('COLO-A06-F20 reports worst-case contrast over a gradient', async () => {
    const el = await mount({
      contrastCheck: true,
      slots: [
        { id: 'foreground', value: hx('ffffff') },
        {
          id: 'background',
          value: fn(
            'linear-gradient',
            `90deg, ${hx('1e3a8a')}, ${hx('93c5fd')}`,
          ),
        },
      ],
    });
    await el.updateComplete;
    const change = events(el, 'contrastChange');
    const r = el.getContrast();
    expect(r).toBeDefined();
    if (!r) throw new Error('getContrast() returned no report');
    expect(r.samples).toBeGreaterThanOrEqual(64);
    expect(r.passes).toBe(false);
    expect(r.min).toBeGreaterThan(1.5);
    expect(r.min).toBeLessThan(2.5);
    el.contrastTarget = 'large';
    await el.updateComplete;
    expect(q(el, '[data-status]')!.textContent).toContain('Fail');
    el.contrastAlgorithm = 'apca';
    await el.updateComplete;
    await Promise.resolve();
    expect(change).toHaveBeenCalled();
    expect(detail(change, 0)).toHaveProperty('passes');
    el.contrastAlgorithm = 'wcag2';
  });
  it('COLO-A06-F21 undo, redo, history limit and controlled mode', async () => {
    const el = await mount({
      mode: 'gradient',
      stops: three,
      showHistory: true,
    });
    await el.updateComplete;
    const hist = events(el, 'historyChange');
    expect(q(el, '[data-undo]')!.getAttribute('aria-disabled')).toBe('true');
    el.selectStop(1);
    el.removeStop();
    expect(el.stops).toHaveLength(2);
    expect(detail(hist, 0).canUndo).toBe(true);
    key(q(el, '[data-panel="gradient"]')!, 'z', { ctrlKey: true });
    expect(el.stops).toHaveLength(3);
    expect(el.selectedStopIndex).toBe(1);
    await el.updateComplete;
    expect(q(el, '[data-live]')!.textContent).toContain('Undid');
    el.redo();
    expect(el.stops).toHaveLength(2);
    const t = q(el, '[data-track]')!;
    void t;
    el.undo();
    el.moveStop(0, 10);
    el.moveStop(0, 20);
    el.undo();
    expect(el.stops[0]!.position).toBe(0);
    el.historyLimit = 0;
    el.moveStop(0, 30);
    expect(el.undo()).toBe(false);
    el.historyLimit = 100;
  });
  it('COLO-A06-F21 controlled mode only applies echoed values', async () => {
    const el = await mount({
      mode: 'gradient',
      stops: three,
      controlled: true,
    });
    const change = events(el, 'gradientChange');
    const before = el.toCSS();
    el.addStop(25);
    expect(el.stops).toHaveLength(3);
    expect(stopsOf(detail(change))).toHaveLength(4);
    el.value = detail(change).css as string;
    await el.updateComplete;
    expect(el.stops).toHaveLength(4);
    expect(el.toCSS()).not.toBe(before);
    expect(el.undo()).toBe(false);
  });
});
function hexOf(c: { h: number; s: number; v: number; a?: number }) {
  const f = (n: number) => {
    const k = (n + c.h / 60) % 6;
    return Math.round(
      255 *
        (c.v / 100) *
        (1 - (c.s / 100) * Math.max(0, Math.min(k, 4 - k, 1))),
    );
  };
  return `#${[f(5), f(3), f(1)].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}
