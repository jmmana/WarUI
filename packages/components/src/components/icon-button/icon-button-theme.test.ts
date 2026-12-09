import { afterEach, expect, test } from 'vitest';
import {
  applyScopedTheme,
  colorScale,
  contrastRatio,
  createTheme,
  exportTokens,
  iconButtonStateNames,
  parseBrandColor,
  styleNonce,
} from './icon-button-theme.js';
import { WarIconButton } from './war-icon-button.js';

const hex = (digits: string): string => String.fromCharCode(35) + digits;

async function add(attrs: Record<string, string> = {}): Promise<WarIconButton> {
  const el = new WarIconButton();
  el.setAttribute('label', 'Like');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
});

test('brand colours parse and contrast is computed', () => {
  expect(parseBrandColor(hex('ffffff'))).toEqual([255, 255, 255]);
  expect(parseBrandColor(hex('000'))).toEqual([0, 0, 0]);
  expect(parseBrandColor('nope')).toBeUndefined();
  expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0);
});

test('createTheme returns tokens, contrast results and pasteable css', () => {
  const theme = createTheme({ color: hex('1a4fd0'), radius: '12px' });
  expect(theme.tokens['--war-color-primary']).toBe(hex('1a4fd0'));
  expect(theme.tokens['--war-radius-md']).toBe('12px');
  expect(theme.contrast.map((c) => c.state)).toContain('focus');
  expect(theme.contrast.every((c) => c.pass)).toBe(true);
  expect(theme.css).toContain('--war-color-primary');
  expect(
    createTheme({ color: 'var(--brand)' }).contrast[0]?.ratio,
  ).toBeUndefined();
});

test('colorScale cycles named and custom palettes', () => {
  expect(colorScale('categorical', 7)).toHaveLength(7);
  expect(colorScale(['a', 'b'], 3)).toEqual(['a', 'b', 'a']);
});

test('state names follow the facts', () => {
  const none = {
    hovered: false,
    active: false,
    toggle: false,
    focused: false,
    disabled: false,
    loading: false,
    hasIcon: true,
    hasLabel: true,
  };
  expect(iconButtonStateNames(none)).toEqual([]);
  expect(
    iconButtonStateNames({
      ...none,
      toggle: true,
      active: true,
      hovered: true,
    }),
  ).toEqual(['hovered', 'selected']);
  expect(
    iconButtonStateNames({ ...none, hasIcon: false, hasLabel: false }),
  ).toEqual(['empty']);
});

test('scoped themes write only changed tokens and can be removed', () => {
  const box = document.createElement('div');
  box.style.setProperty('--war-color-primary', 'x');
  const undo = applyScopedTheme(box, 'dark', { '--war-color-primary': 'x' });
  expect(box.style.getPropertyValue('color-scheme')).toBe('dark');
  expect(box.dataset['theme']).toBe('dark');
  undo();
  expect(box.dataset['theme']).toBeUndefined();
  expect(box.style.getPropertyValue('color-scheme')).toBe('');
  expect(box.style.getPropertyValue('--war-color-primary')).toBe('x');
});

test('exportTokens lists tokens and styleNonce reads the element', async () => {
  const el = await add();
  el.style.setProperty('--war-icon-button-radius', '9px');
  expect(exportTokens(el, 'css')).toContain('--war-icon-button-radius: 9px;');
  expect(
    (JSON.parse(exportTokens(el, 'json')) as Record<string, string>)[
      '--war-icon-button-radius'
    ],
  ).toBe('9px');
  el.setAttribute('nonce', 'abc');
  expect(typeof styleNonce(el)).toBe('string');
});

test('theme, palette and font scale reflect on the element', async () => {
  const el = await add({ theme: 'high-contrast', palette: 'sequential' });
  expect(el.theme).toBe('high-contrast');
  expect(el.palette).toBe('sequential');
  el.fontScale = 1.5;
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-icon-button-font-scale')).toBe('1.5');
  el.fontScale = 9;
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-icon-button-font-scale')).toBe('');
});

test('state attribute mirrors selected, disabled and empty', async () => {
  const el = await add({ toggle: '', active: '' });
  expect(el.getAttribute('data-state')).toContain('selected');
  el.disabled = true;
  await el.updateComplete;
  expect(el.getAttribute('data-state')).toContain('disabled');
  expect(el.getAttribute('data-state')).toContain('empty');
  el.dispatchEvent(new Event('pointerenter'));
  expect(el.getAttribute('data-state')).toContain('hovered');
});

test('tooltip and empty slots replace defaults', async () => {
  const el = new WarIconButton();
  el.setAttribute('aria-hidden', 'true');
  const tip = document.createElement('span');
  tip.slot = 'tooltip';
  tip.textContent = 'Custom';
  const empty = document.createElement('span');
  empty.slot = 'empty';
  el.append(tip, empty);
  document.body.append(el);
  await el.updateComplete;
  const root = el.shadowRoot!;
  expect(root.querySelector('slot[name=tooltip]')).not.toBeNull();
  expect(root.querySelector('slot[name=empty]')).not.toBeNull();
});
