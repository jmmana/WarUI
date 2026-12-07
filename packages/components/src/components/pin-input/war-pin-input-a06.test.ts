import { afterEach, expect, test } from 'vitest';
import {
  PIN_INPUT_PARTS,
  PIN_INPUT_TOKENS,
  applyPinInputTheme,
  createPinInputTheme,
  exportPinInputTokens,
} from './pin-input-theme.js';
import { WarPinInput } from './war-pin-input.js';

async function make(attrs: Record<string, string> = {}): Promise<WarPinInput> {
  const el = new WarPinInput();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const styles = (): string =>
  (WarPinInput.styles as { cssText?: string }[])
    .map((s) => s.cssText ?? '')
    .join('');

afterEach(() => document.body.replaceChildren());

test('PINI-A06-F01 tokens drive the visuals', async () => {
  for (const name of PIN_INPUT_TOKENS.slice(0, 6))
    expect(styles()).toContain(name);
});

test('PINI-A06-F02 light, dark and auto themes', async () => {
  const el = await make({ theme: 'dark' });
  expect(el.theme).toBe('dark');
  expect(styles()).toContain('color-scheme: light dark');
});

test('PINI-A06-F03 high-contrast theme', async () => {
  expect((await make({ theme: 'high-contrast' })).theme).toBe('high-contrast');
  expect(styles()).toContain("theme='high-contrast'");
});

test('PINI-A06-F04 density is independent of size', async () => {
  const el = await make({ density: 'compact', size: 'lg' });
  expect([el.density, el.size]).toEqual(['compact', 'lg']);
});

test('PINI-A06-F05 rendered parts are documented', async () => {
  const el = await make({ groups: '3-3', tooltip: 'x' });
  const used = Array.from(el.shadowRoot?.querySelectorAll('[part]') ?? []);
  for (const node of used)
    expect(PIN_INPUT_PARTS).toContain(node.getAttribute('part'));
});

test('PINI-A06-F06 state attributes', async () => {
  const el = await make();
  expect(el.dataset.state).toBe('empty');
  el.value = '12';
  await el.updateComplete;
  expect(el.dataset.state).toBe('partial');
  el.state = 'error';
  await el.updateComplete;
  expect(el.dataset.state).toBe('error');
});

test('PINI-A06-F07 brand kit checks contrast', async () => {
  const theme = createPinInputTheme({
    color: ['rgb', '(0 0 0)'].join(''),
    radius: '4px',
  });
  expect(theme.pass).toBe(true);
  expect(theme.tokens['--war-pin-input-radius']).toBe('4px');
  expect(createPinInputTheme({ color: 'brand' }).pass).toBe(false);
});

test('PINI-A06-F08 group palettes', async () => {
  const el = await make({ palette: 'categorical', groups: '3-3' });
  expect(el.palette).toBe('categorical');
  expect(styles()).toContain('--war-pin-input-group-2');
});

test('PINI-A06-F09 font scale', async () => {
  const el = await make({ 'font-scale': '1.5' });
  expect(el.style.getPropertyValue('--war-pin-input-font-scale')).toBe('1.5');
  expect(styles()).toContain('tabular-nums');
});

test('PINI-A06-F10 slots', async () => {
  const el = await make();
  const names = Array.from(el.shadowRoot?.querySelectorAll('slot') ?? []).map(
    (slot) => slot.name,
  );
  expect(names).toEqual(['label', 'empty', 'hint']);
});

test('PINI-A06-F11 scoped theme', async () => {
  const scope = document.createElement('div');
  const undo = applyPinInputTheme(scope, { '--war-pin-input-gap': '1px' });
  expect(scope.style.getPropertyValue('--war-pin-input-gap')).toBe('1px');
  undo();
  expect(scope.getAttribute('style') ?? '').toBe('');
  expect(document.documentElement.getAttribute('style')).toBeNull();
});

test('PINI-A06-F12 token export', async () => {
  const el = await make();
  const json = JSON.parse(exportPinInputTokens(el, 'json')) as object;
  expect(Object.keys(json)).toEqual([...PIN_INPUT_TOKENS]);
  expect(exportPinInputTokens(el)).toContain('war-pin-input {');
});
