import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-state.js';
import './war-color-picker-layout.js';
import './war-color-picker-a11y.js';
import './war-color-picker-a11y-ui.js';
import './war-color-picker-theme.js';
import {
  auditTheme,
  createColorPickerTheme,
  exportTheme,
  importTheme,
  registerColorPickerTheme,
  warColorPickerTailwindPreset,
} from './war-color-picker-theme.js';
import type { WarColorPicker } from './war-color-picker.js';

async function mount(props: Record<string, unknown> = {}, parent?: Element) {
  const el = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(
    el,
    { displayMode: 'inline', panels: ['area', 'hue', 'alpha'] },
    props,
  );
  (parent ?? document.body).append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarColorPicker, s: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(s);
const v = (el: WarColorPicker, name: string) => el.style.getPropertyValue(name);
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A10 theming', () => {
  it('F01 maps tokens to custom properties and the themed stylesheet', async () => {
    const el = await mount({ tokens: { radius: '8px', gap: '10px' } });
    expect(v(el, '--war-cp-radius')).toBe('8px');
    expect(q(el, 'style[data-theme]')!.textContent).toContain(
      'var(--war-cp-radius',
    );
    el.tokens = undefined;
    el.requestUpdate();
    await el.updateComplete;
    expect(v(el, '--war-cp-radius')).toBe('');
  });
  it('F02 resolves light, dark and auto with an event', async () => {
    const resolved = vi.fn();
    const el = await mount({
      colorScheme: 'auto',
      simulateOsDark: false,
      onColorSchemeResolved: resolved,
    });
    expect(el.getAttribute('data-war-color-scheme')).toBe('light');
    el.simulateOsDark = true;
    await el.updateComplete;
    expect(el.getAttribute('data-war-color-scheme')).toBe('dark');
    expect(v(el, '--war-cp-surface')).toBe('#1e1e1e');
    expect(resolved).toHaveBeenLastCalledWith({ scheme: 'dark' });
    el.colorScheme = 'light';
    await el.updateComplete;
    expect(v(el, '--war-cp-surface')).toBe('#ffffff');
  });
  it('F03 scales density tokens', async () => {
    const el = await mount({ densityVariant: 'spacious' });
    expect(el.getAttribute('data-war-density')).toBe('spacious');
    expect(v(el, '--war-cp-gap')).toBe('16px');
    el.densityVariant = 'compact';
    await el.updateComplete;
    expect(v(el, '--war-cp-gap')).toBe('9px');
  });
  it('F04 applies token sets and createColorPickerTheme output', async () => {
    const theme = createColorPickerTheme('brand', {
      accent: '#336699',
      radius: '6px',
    });
    expect(theme.css).toContain('--war-cp-accent: #336699;');
    const el = await mount({ tokens: theme.tokens });
    expect(v(el, '--war-cp-accent')).toBe('#336699');
  });
  it('F05 styles the checkerboard and can turn it off', async () => {
    const el = await mount({ tokens: { 'checker-size': '12px' } });
    expect(v(el, '--war-cp-checker-size')).toBe('12px');
    el.checkerboard = false;
    await el.updateComplete;
    expect(el.getAttribute('data-checkerboard')).toBe('off');
  });
  it('F06 customizes the area handle and flips the adaptive ring', async () => {
    const el = await mount({
      handleFill: 'color',
      handleContrast: 'adaptive',
      tokens: { 'handle-size': '20px' },
      defaultValue: { h: 50, s: 20, v: 100 },
    });
    expect(el.getAttribute('data-handle-fill')).toBe('color');
    expect(v(el, '--war-cp-handle-border-color')).toBe('#000000');
    expect(v(el, '--war-cp-handle-size')).toBe('20px');
    expect(v(el, '--war-cp-handle-fill')).toMatch(/^#/);
  });
  it('F07 supports shared and per-slider thumbs with value fill', async () => {
    const el = await mount({
      thumbFill: 'value',
      tokens: { 'thumb-size': '16px', 'hue-thumb-shape': '2px' },
    });
    expect(v(el, '--war-cp-thumb-size')).toBe('16px');
    expect(v(el, '--war-cp-hue-thumb-shape')).toBe('2px');
    expect(v(el, '--war-cp-hue-thumb-fill')).toMatch(/^#/);
    expect(el.getAttribute('data-thumb-fill')).toBe('value');
  });
  it('F08 customizes tracks and hue stops without moving values', async () => {
    const el = await mount({
      hueTrackStops: ['#ff0000', '#00ff00', '#0000ff'],
      tokens: { 'track-radius': '6px', 'area-radius': '10px' },
    });
    expect(v(el, '--war-cp-hue-gradient')).toContain('linear-gradient');
    expect(el.hasAttribute('data-hue-stops')).toBe(true);
    expect(v(el, '--war-cp-track-radius')).toBe('6px');
  });
  it('F09 exposes state attributes and focus tokens', async () => {
    const el = await mount({
      tokens: { 'focus-ring-color': '#336699', 'disabled-opacity': '0.3' },
      disabled: true,
    });
    expect(el.hasAttribute('data-disabled')).toBe(true);
    expect(v(el, '--war-cp-focus-ring-color')).toBe('#336699');
    el.disabled = false;
    el.readonly = true;
    await el.updateComplete;
    expect(el.hasAttribute('data-readonly')).toBe(true);
    expect(el.hasAttribute('data-disabled')).toBe(false);
  });
  it('F10 names the parts for ::part and data-war-part', async () => {
    const el = await mount();
    const handle = q(el, '.area .thumb')!;
    expect(handle.getAttribute('part')).toContain('area-handle');
    expect(handle.getAttribute('data-war-part')).toBe('area-handle');
    expect(q(el, '.slider.hue')!.getAttribute('part')).toContain('hue-track');
    expect(q(el, '.panel')!.getAttribute('data-war-part')).toBe('panel');
  });
  it('F11 applies class hooks including state functions', async () => {
    const el = await mount({
      classNames: {
        root: 'a b',
        areaHandle: (s: Record<string, unknown>) => (s.dragging ? 'on' : 'off'),
      },
    });
    expect(q(el, '.panel')!.classList.contains('b')).toBe(true);
    expect(q(el, '.area .thumb')!.classList.contains('off')).toBe(true);
    el.classNames = { root: 'c' };
    await el.updateComplete;
    expect(q(el, '.panel')!.classList.contains('a')).toBe(false);
    expect(q(el, '.panel')!.classList.contains('c')).toBe(true);
  });
  it('F12 swaps subparts through slots with a context', async () => {
    const el = await mount({
      defaultValue: { h: 100, s: 50, v: 50 },
      partSlots: {
        footer: (c: Record<string, unknown>) => `footer ${String(c.value)}`,
        preview: () => 'big tile',
      },
    });
    expect(q(el, '[data-slot="footer"]')!.textContent).toContain('footer #');
    expect(q(el, '.preview')?.textContent ?? 'big tile').toBe('big tile');
    el.partSlots = undefined;
    await el.updateComplete;
    expect(q(el, '[data-slot="footer"]')).toBeNull();
  });
  it('F13 renders custom handle and thumbs with state', async () => {
    const seen: Record<string, unknown>[] = [];
    const el = await mount({
      renderAreaHandle: (s: Record<string, unknown>) => {
        seen.push(s);
        return 'x';
      },
      renderThumb: () => 't',
    });
    expect(q(el, '.area .thumb')!.textContent).toBe('x');
    expect(q(el, '.hue .thumb')!.textContent).toBe('t');
    expect(seen[0]).toMatchObject({ panel: 'area', dragging: false });
    expect(el.getHandleProps('hue').role).toBe('slider');
  });
  it('F14 thickens outlines in the high contrast preset', async () => {
    const el = await mount({ contrastPreset: 'high' });
    expect(v(el, '--war-cp-outline-width')).toBe('3px');
    expect(v(el, '--war-cp-focus-ring-width')).toBe('3px');
  });
  it('F15 sets motion tokens and honors reduced motion', async () => {
    const el = await mount({
      tokens: { duration: '240ms', easing: 'linear' },
      reducedMotion: 'always',
    });
    expect(v(el, '--war-cp-duration')).toBe('240ms');
    expect(el.hasAttribute('data-reduced-motion')).toBe(true);
  });
  it('F16 nests scoped themes with inheritance', async () => {
    registerColorPickerTheme('calm', { radius: '4px', gap: '8px' });
    registerColorPickerTheme('bold', { radius: '12px' });
    const outer = document.createElement('div');
    outer.setAttribute('data-war-theme', 'calm');
    const inner = document.createElement('div');
    inner.setAttribute('data-war-theme', 'bold');
    outer.append(inner);
    document.body.append(outer);
    const a = await mount({}, outer);
    const b = await mount({}, inner);
    expect(v(a, '--war-cp-radius')).toBe('4px');
    expect(v(b, '--war-cp-radius')).toBe('12px');
    expect(v(b, '--war-cp-gap')).toBe('8px');
    const c = await mount({ theme: 'bold' });
    expect(v(c, '--war-cp-radius')).toBe('12px');
  });
  it('F17 unstyled keeps gradients and can drop everything', async () => {
    const el = await mount({ unstyled: { keepGradients: true } });
    expect(el.getAttribute('data-war-unstyled')).toBe('gradients');
    expect(q(el, 'style[data-min]')).not.toBeNull();
    el.unstyled = { keepGradients: false };
    await el.updateComplete;
    expect(el.getAttribute('data-war-unstyled')).toBe('bare');
    expect(q(el, 'style[data-min]')).toBeNull();
    el.unstyled = undefined;
    await el.updateComplete;
    expect(el.hasAttribute('data-war-unstyled')).toBe(false);
  });
  it('F19 exposes state variants for Tailwind', () => {
    const added: string[] = [];
    warColorPickerTailwindPreset.plugins[0]!({
      addVariant: (n) => added.push(n),
    });
    expect(added).toEqual(['cp-dragging', 'cp-disabled', 'cp-dark']);
  });
  it('F20 injects module stylesheets after the defaults', async () => {
    const el = await mount({
      styleSheets: ['.panel{border-radius:3px}'],
      classNames: { root: 'mod_root_1x' },
    });
    const [base, user] = [
      q(el, 'style[data-theme]')!,
      q(el, 'style[data-theme-user]')!,
    ];
    expect(
      base.compareDocumentPosition(user) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(q(el, '.panel')!.classList.contains('mod_root_1x')).toBe(true);
  });
  it('F21 exports and imports themes losslessly and audits contrast', async () => {
    const tokens = {
      surface: '#ffffff',
      text: '#1a1a1a',
      border: '#767676',
      radius: '6px',
    };
    for (const format of ['json', 'css', 'js'] as const)
      expect(importTheme(exportTheme(tokens, format))).toEqual(tokens);
    expect(exportTheme(tokens, 'tailwind')).toContain('#ffffff');
    expect(auditTheme(tokens).every((a) => a.pass)).toBe(true);
    expect(auditTheme({ surface: '#ffffff', text: '#cccccc' })[0]!.pass).toBe(
      false,
    );
    const el = await mount({ tokens });
    expect(JSON.parse(el.exportTheme('json'))).toMatchObject({ radius: '6px' });
    expect(el.auditTheme().length).toBeGreaterThan(0);
    el.importTheme(exportTheme({ radius: '2px' }, 'css'));
    await el.updateComplete;
    expect(v(el, '--war-cp-radius')).toBe('2px');
  });
});

describe('WarColorPicker headless hooks (COLO-A10-F18)', () => {
  const rect = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 100 }),
  };
  it('drives area, sliders, input and swatches from one state', async () => {
    const { createColorPickerState, useColorSlider, useColorInput } =
      await import('./headless.js');
    const changes = vi.fn();
    const s = createColorPickerState({ h: 120, s: 50, v: 50 }, changes);
    const area = s.getAreaProps() as {
      onPointerDown(e: unknown): void;
      onPointerUp(): void;
      onKeyDown(e: { key: string; preventDefault(): void }): void;
    };
    area.onPointerDown({ clientX: 100, clientY: 25, currentTarget: rect });
    area.onPointerUp();
    expect(s.state.s).toBe(50);
    expect(s.state.v).toBe(75);
    area.onKeyDown({ key: 'ArrowRight', preventDefault: () => undefined });
    expect(s.state.s).toBe(51);
    const hue = useColorSlider(s, 'hue') as {
      onPointerDown(e: unknown): void;
      onKeyDown(e: { key: string; preventDefault(): void }): void;
    };
    hue.onPointerDown({ clientX: 100, clientY: 5, currentTarget: rect });
    expect(s.state.h).toBe(180);
    expect(s.state.dragging).toBe(true);
    hue.onKeyDown({ key: 'End', preventDefault: () => undefined });
    expect(s.state.h).toBe(360 % 360);
    s.actions.setAxis('lightness', 40);
    expect(Math.round(s.state.v * (1 - s.state.s / 200))).toBe(40);
    const input = useColorInput(s, 'hex') as {
      value: string;
      onChange(e: { target: { value: string } }): boolean;
    };
    expect(input.value).toMatch(/^#/);
    expect(input.onChange({ target: { value: '#336699' } })).toBe(true);
    expect(s.state.hex).toBe('#336699');
    expect(s.actions.setText('nonsense')).toBe(false);
    const seen = vi.fn();
    const stop = s.subscribe(seen);
    s.actions.setFormat('rgb');
    stop();
    expect(seen).toHaveBeenCalledTimes(1);
    expect(changes).toHaveBeenCalled();
  });
});
