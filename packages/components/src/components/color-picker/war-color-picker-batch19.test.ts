import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-state.js';
import './war-color-picker-popover.js';
import './war-color-picker-a11y-ui.js';
import './war-color-picker-theme.js';
import {
  Controllable,
  EVENT_MAP,
  OPTION_SCHEMA,
  colorPickerAction,
  createColorPicker,
  createModelBinding,
  defineWarColorPicker,
  forwardPublicEvents,
  runConformance,
} from './integration.js';
import {
  ENTRY_POINTS,
  composeValidators,
  createCellEditorBridge,
  createCellRendererBridge,
  exportTokens,
  loadColorPicker,
  loadTokens,
  renderDeclarativeShadowDom,
  sanitizeIdentifier,
  validators,
} from './integration-data.js';
import {
  contrastRatio,
  convert,
  formatColor,
  isValidColor,
  meetsContrast,
  parseColorOrThrow,
  suggestAccessible,
  tryParseColor,
  registerContrastAlgorithm,
} from './color-utils.js';
import { createValueAccessor } from './war-color-picker-adapters.js';
import type { WarColorPicker } from './war-color-picker.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});
const host = () => {
  const d = document.createElement('div');
  document.body.append(d);
  return d;
};

describe('WarColorPicker area A13 integration', () => {
  it('F01 mounts without a framework, silences programmatic changes and destroys cleanly', async () => {
    const onChange = vi.fn();
    const onInput = vi.fn();
    const adds: string[] = [];
    const spy = vi
      .spyOn(document, 'addEventListener')
      .mockImplementation((t) => void adds.push(t));
    const box = host();
    const picker = createColorPicker(box, {
      value: '#3366ff',
      format: 'hex',
      onChange,
      onInput,
    });
    await picker.element.updateComplete;
    expect(picker.getValue()).toBe('#3366ff');
    picker.setValue('#112233');
    expect(picker.getValue()).toBe('#112233');
    expect(onChange).not.toHaveBeenCalled();
    picker.setValue('#445566', { emit: true });
    await picker.element.updateComplete;
    spy.mockRestore();
    picker.destroy();
    expect(box.children).toHaveLength(0);
    picker.destroy();
  });
  it('F02 defines the element idempotently and forwards bubbling composed events', async () => {
    expect(defineWarColorPicker()).toBe('war-color-picker');
    expect(() => defineWarColorPicker()).not.toThrow();
    expect(defineWarColorPicker('x-brand-picker')).toBe('x-brand-picker');
    expect(() => defineWarColorPicker('x-brand-picker')).not.toThrow();
    const el = document.createElement('war-color-picker') as WarColorPicker;
    document.body.append(el);
    await el.updateComplete;
    forwardPublicEvents(el);
    const seen: Event[] = [];
    document.addEventListener('war-change', (e) => seen.push(e));
    (el as unknown as { setValue(v: string, o: object): void }).setValue(
      '#123456',
      { emit: true },
    );
    expect(seen).toHaveLength(1);
    expect(seen[0]!.bubbles && seen[0]!.composed).toBe(true);
  });
  it('F03 keeps controlled value authoritative and warns on mode switches', () => {
    const warn = vi.fn();
    const onChange = vi.fn();
    const c = new Controllable({ value: '#111111', onChange }, warn);
    c.propose('#222222');
    expect(c.value).toBe('#111111');
    expect(onChange).toHaveBeenCalledWith('#222222');
    c.update({ onChange });
    expect(warn).toHaveBeenCalledTimes(1);
    c.propose('#333333');
    expect(c.value).toBe('#333333');
  });
  it('F04 binds a model without loops and honours lazy updates', async () => {
    const el = document.createElement('war-color-picker') as WarColorPicker;
    document.body.append(el);
    await el.updateComplete;
    const eager = vi.fn();
    const lazy = vi.fn();
    const a = createModelBinding(el, { onUpdate: eager });
    const set = (v: string) =>
      (el as unknown as { setValue(v: string, o: object): void }).setValue(v, {
        emit: true,
      });
    set('#aa0000');
    expect(eager).toHaveBeenCalledTimes(1);
    a.set('#aa0000');
    a.set('#bb0000');
    expect(eager).toHaveBeenCalledTimes(1);
    a.dispose();
    const b = createModelBinding(el, { lazy: true, onUpdate: lazy });
    el.dispatchEvent(new CustomEvent('valueInput'));
    expect(lazy).not.toHaveBeenCalled();
    b.dispose();
  });
  it('F05 writes values without emitting and marks touched on blur', async () => {
    const el = document.createElement('war-color-picker') as WarColorPicker;
    document.body.append(el);
    await el.updateComplete;
    const acc = createValueAccessor(el);
    const change = vi.fn();
    const touched = vi.fn();
    acc.registerOnChange(change);
    acc.registerOnTouched(touched);
    acc.writeValue('#445566');
    expect(change).not.toHaveBeenCalled();
    el.dispatchEvent(new FocusEvent('focusout'));
    expect(touched).toHaveBeenCalled();
    acc.setDisabledState(true);
    expect(el.disabled).toBe(true);
    acc.dispose();
  });
  it('F06 creates one instance per action node, updates in place and cleans up', async () => {
    const box = host();
    const oninput = vi.fn();
    const action = colorPickerAction(box, { value: '#336699', oninput });
    expect(box.querySelectorAll('war-color-picker')).toHaveLength(1);
    action.update({ value: '#993366', oninput });
    action.update({ value: '#993366', disabled: true, oninput });
    expect(box.querySelectorAll('war-color-picker')).toHaveLength(1);
    expect(action.instance.element.disabled).toBe(true);
    action.destroy();
    expect(box.children).toHaveLength(0);
  });
  it('F07 exposes a single schema, an event map and a conformance run', async () => {
    expect(Object.keys(OPTION_SCHEMA)).toEqual(['value', 'format', 'disabled']);
    expect(EVENT_MAP.change.react).toBe('onChange');
    expect(EVENT_MAP.input.vue).toBe('input');
    const el = document.createElement('war-color-picker') as WarColorPicker;
    document.body.append(el);
    await el.updateComplete;
    const log = runConformance(el);
    expect(log.map((s) => s.step)).toEqual([
      'set value silently',
      'set value with emit',
      'disable',
    ]);
    expect(log[0]!.events).toEqual([]);
    expect(log[1]!.events).toContain('change');
  });
  it('F08 maps formats to typed values', () => {
    const options = {
      value: '#aabbcc',
      format: 'hex',
    } satisfies import('./color-utils.js').WarColorPickerOptions<'hex'>;
    const value: `#${string}` = options.value;
    expect(value.startsWith('#')).toBe(true);
    const r = convert('#336699', 'oklch');
    expect(r.ok && r.value.startsWith('oklch(')).toBe(true);
  });
  it('F09 parses CSS syntax into result objects and converts round-trip', () => {
    expect(tryParseColor('rebeccapurple').ok).toBe(true);
    const bad = tryParseColor('nope(1)');
    expect(bad.ok).toBe(false);
    expect(!bad.ok && bad.error.code).toBe('syntax');
    expect(!tryParseColor('').ok).toBe(true);
    expect(() => parseColorOrThrow('zzz')).toThrow(SyntaxError);
    expect(isValidColor('oklch(0.7 0.1 200 / 0.5)')).toBe(true);
    const o = convert('#336699', 'oklch');
    expect(o.ok).toBe(true);
    if (o.ok) {
      const back = convert(o.value, 'hex');
      expect(back.ok && back.value).toBe('#336699');
    }
    expect(formatColor({ h: 0, s: 100, v: 100, a: 0.5 }, 'hwb')).toContain(
      'hwb(',
    );
    expect(convert({ h: 210, s: 60, v: 80 }, 'lab', { precision: 1 }).ok).toBe(
      true,
    );
  });
  it('F10 matches WCAG ratios, composites alpha and suggests hue-preserving fixes', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 1);
    expect(meetsContrast(4.5, 'AA', 'normal')).toBe(true);
    expect(meetsContrast(4.5, 'AAA', 'normal')).toBe(false);
    expect(contrastRatio('#00000000', '#ffffff')).toBeCloseTo(1, 1);
    const fix = suggestAccessible('#8899aa', '#ffffff', { level: 'AA' });
    expect(fix.changed).toBe(true);
    expect(fix.ratio).toBeGreaterThanOrEqual(4.5);
    const before = parseColorOrThrow('#8899aa');
    expect(Math.abs(fix.color.h - before.h)).toBeLessThan(2);
    registerContrastAlgorithm({
      name: 'always-pass',
      ratio: () => 100,
      threshold: () => 3,
    });
    expect(contrastRatio('#fff', '#fff', 'always-pass')).toBe(100);
  });
  it('F11 composes validators with localizable messages', () => {
    const v = composeValidators(
      validators.required(),
      validators.noAlpha(),
      validators.inPalette(['#336699', '#ff0000']),
      validators.minContrast('#ffffff'),
    );
    expect(v('').code).toBe('required');
    expect(v('nonsense').code).toBe('invalid');
    expect(v('#33669980').code).toBe('noAlpha');
    expect(v('#00ff00').code).toBe('inPalette');
    expect(v('#336699').valid).toBe(true);
    expect(
      validators.required({ required: 'Falta un color.' })(null).message,
    ).toBe('Falta un color.');
  });
  it('F12 participates in native forms and exposes validity', async () => {
    const form = document.createElement('form');
    const el = document.createElement('war-color-picker') as WarColorPicker;
    el.setAttribute('name', 'brand');
    form.append(el);
    document.body.append(form);
    await el.updateComplete;
    expect(
      (el.constructor as { formAssociated?: boolean }).formAssociated,
    ).toBe(true);
    expect(typeof el.checkValidity).toBe('function');
    expect(typeof el.formResetCallback).toBe('function');
    el.formDisabledCallback?.(true);
    expect(el.disabled).toBe(true);
  });
  it('F13 keeps one popover open unless nested', async () => {
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(
      () => undefined,
    );
    const make = async () => {
      const e = document.createElement('war-color-picker') as WarColorPicker;
      e.displayMode = 'popover';
      document.body.append(e);
      await e.updateComplete;
      return e;
    };
    const a = await make();
    const b = await make();
    a.show();
    await a.updateComplete;
    b.show();
    await b.updateComplete;
    await a.updateComplete;
    expect(a.isOpen).toBe(false);
    expect(b.isOpen).toBe(true);
    const c = await make();
    c.layerParent = b;
    c.show();
    await c.updateComplete;
    expect(b.isOpen).toBe(true);
    expect(c.isOpen).toBe(true);
  });
  it('F14 renders plain recyclable DOM and tolerates invalid values', () => {
    const r = createCellRendererBridge({
      format: 'hex',
      showLabel: true,
      emptyText: '-',
    });
    const cell = r.render('hsl(210, 60%, 50%)');
    expect(cell.dataset.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(cell.querySelector('war-color-picker')).toBeNull();
    expect(() => r.render('nonsense', cell)).not.toThrow();
    expect(cell.hasAttribute('data-invalid')).toBe(true);
    r.render(undefined, cell);
    expect(cell.textContent).toBe('-');
    r.destroy(cell);
    expect(cell.childNodes).toHaveLength(0);
  });
  it('F15 and F16 follow the editor contract order and normalize on commit', async () => {
    const calls: string[] = [];
    const editor = createCellEditorBridge(
      { format: 'hex', popup: true, validate: validators.noAlpha() },
      (c) => calls.push(c),
    );
    const box = host();
    editor.mount(box, 'hsl(210, 60%, 50%)');
    editor.afterGuiAttached();
    editor.focus();
    const value = editor.getValue();
    expect(value).toMatch(/^#[0-9a-f]{6}$/);
    expect(editor.isCancelAfterEnd()).toBe(false);
    expect(editor.isPopup()).toBe(true);
    editor.destroy();
    expect(calls).toEqual([
      'mount',
      'afterGuiAttached',
      'focus',
      'getValue',
      'isCancelAfterEnd',
      'destroy',
    ]);
    expect(box.children).toHaveLength(0);
  });
  it('F17 loads DTCG tokens with recursive aliases and ignores non-colors', () => {
    const notice = vi.fn();
    const out = loadTokens(
      {
        brand: {
          $type: 'color',
          primary: { $value: '#3366ff' },
          accent: { $value: '{brand.primary}' },
        },
        semantic: { link: { $type: 'color', $value: '{brand.accent}' } },
        size: { $type: 'dimension', small: { $value: '4px' } },
      },
      notice,
    );
    expect(out.swatches.map((s) => s.path)).toEqual([
      'brand.primary',
      'brand.accent',
      'semantic.link',
    ]);
    expect(out.swatches[2]!.value).toBe('#3366ff');
    expect(out.swatches[2]!.ref).toBe('brand.accent');
    expect(out.ignored).toEqual(['size.small']);
    expect(notice).toHaveBeenCalled();
    expect(Object.keys(out.groups)).toEqual(['brand', 'semantic']);
  });
  it('F18 exports valid CSS, DTCG and sanitized identifiers', () => {
    const { swatches } = loadTokens({
      brand: { primary: { $type: 'color', $value: '#3366ff' } },
    });
    const css = exportTokens(swatches, 'css', { prefix: 'My Brand!' });
    expect(css).toBe(':root {\n  --my-brand-brand-primary: #3366ff;\n}');
    const dtcg = JSON.parse(exportTokens(swatches, 'dtcg')) as Record<
      string,
      Record<string, Record<string, string>>
    >;
    expect(dtcg.brand!.primary!.$type).toBe('color');
    expect(sanitizeIdentifier('9 lives')).toBe('c-9-lives');
    expect(sanitizeIdentifier('')).toBe('color');
    expect(exportTokens(swatches, 'css', { space: 'oklch' })).toContain(
      'oklch(',
    );
  });
  it('F19 ships documented custom properties and forced-colors rules', async () => {
    const el = document.createElement('war-color-picker') as WarColorPicker;
    el.tokens = { surface: '#202020' };
    document.body.append(el);
    await el.updateComplete;
    expect(el.style.getPropertyValue('--war-cp-surface')).toBe('#202020');
    const css = [...el.shadowRoot!.querySelectorAll('style')]
      .map((s) => s.textContent)
      .join('');
    expect(css).toContain('forced-colors');
  });
  it('F20 renders a declarative shadow DOM template with the swatch', () => {
    const html = renderDeclarativeShadowDom('hsl(210, 70%, 50%)');
    expect(html).toContain('<template shadowrootmode="open">');
    expect(html).toContain('war-cp-swatch');
    expect(renderDeclarativeShadowDom('hsl(210, 70%, 50%)')).toBe(html);
  });
  it('F21 documents budgets and retries failed dynamic imports', async () => {
    expect(
      ENTRY_POINTS.find((e) => e.imports === 'color-utils')!.includesUi,
    ).toBe(false);
    let n = 0;
    const loaded = await loadColorPicker(
      () =>
        ++n < 3
          ? Promise.reject(new Error('net'))
          : Promise.resolve({ ok: true }),
      { retries: 3, delayMs: 1 },
    );
    expect(loaded).toEqual({ ok: true });
    await expect(
      loadColorPicker(() => Promise.reject(new Error('down')), {
        retries: 1,
        delayMs: 1,
      }),
    ).rejects.toThrow('down');
  });
});
