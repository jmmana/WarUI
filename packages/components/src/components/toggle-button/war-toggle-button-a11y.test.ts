import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { WarToggleButton } from './war-toggle-button.js';
import {
  contrastRatio,
  meetsAA,
  parseRgb,
  textOfIds,
} from './toggle-button-a11y.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  setDevMode(false);
});
async function add(
  setup: (el: WarToggleButton) => void = () => undefined,
  text = 'Bold',
): Promise<WarToggleButton> {
  const el = new WarToggleButton();
  el.textContent = text;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  await vi.advanceTimersByTimeAsync(0);
  await el.updateComplete;
  return el;
}
const native = (el: WarToggleButton): HTMLButtonElement =>
  el.shadowRoot!.querySelector('button')!;
const part = (el: WarToggleButton, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`);

test('TOGG-A05-F01 a native button keeps aria-pressed in sync', async () => {
  const el = await add();
  expect(native(el).tagName).toBe('BUTTON');
  for (const next of [true, false]) {
    el.setPressed(next);
    await el.updateComplete;
    expect(native(el).getAttribute('aria-pressed')).toBe(String(next));
  }
});

test('TOGG-A05-F02 Space and Enter reach a native button without scroll handling', async () => {
  const el = await add();
  const space = new KeyboardEvent('keydown', {
    key: ' ',
    cancelable: true,
    bubbles: true,
  });
  native(el).dispatchEvent(space);
  expect(space.defaultPrevented).toBe(false);
  const repeat = new KeyboardEvent('keydown', {
    key: 'Enter',
    repeat: true,
    cancelable: true,
    bubbles: true,
  });
  native(el).dispatchEvent(repeat);
  expect(repeat.defaultPrevented).toBe(true);
});

test('TOGG-A05-F03 names come from labelled-by, aria-label or text, with a described-by text', async () => {
  const outside = document.createElement('span');
  outside.id = 'name';
  outside.textContent = 'Toggle bold';
  const help = document.createElement('span');
  help.id = 'help';
  help.textContent = 'Applies to the selection';
  document.body.append(outside, help);
  const el = await add((e) => {
    e.setAttribute('labelled-by', 'name');
    e.setAttribute('described-by', 'help');
  });
  expect(native(el).getAttribute('aria-label')).toBe('Toggle bold');
  expect(el.shadowRoot!.getElementById('desc')!.textContent).toBe(
    'Applies to the selection',
  );
  expect(native(el).getAttribute('aria-describedby')).toBe('desc');
  expect(textOfIds(el, 'name help')).toBe(
    'Toggle bold Applies to the selection',
  );
  const plain = await add((e) => e.setAttribute('aria-label', 'Custom'));
  expect(native(plain).getAttribute('aria-label')).toBe('Custom');
});

test('TOGG-A05-F04/F10 state changes are announced politely with custom or default words', async () => {
  const el = await add();
  el.setPressed(true);
  await el.updateComplete;
  await el.updateComplete;
  expect(part(el, 'live')!.textContent).toBe('pressed');
  expect(part(el, 'live')!.getAttribute('aria-live')).toBe('polite');
  const custom = await add((e) => {
    e.setAttribute('pressed-label', 'Hide grid');
    e.setAttribute('unpressed-label', 'Show grid');
  });
  custom.setPressed(true);
  await custom.updateComplete;
  await custom.updateComplete;
  expect(part(custom, 'live')!.textContent).toBe('Hide grid');
  const quiet = await add((e) => e.setAttribute('announce-changes', 'false'));
  quiet.setPressed(true);
  await quiet.updateComplete;
  expect(part(quiet, 'live')!.textContent).toBe('');
});

test('TOGG-A05-F05/F08 reduced-motion respect reflects and the control stays focusable', async () => {
  const el = await add((e) =>
    e.setAttribute('respect-reduced-motion', 'false'),
  );
  expect(el.respectReducedMotion).toBe(false);
  el.focus();
  expect(el.shadowRoot!.activeElement).toBe(native(el));
  const normal = await add();
  expect(normal.respectReducedMotion).toBe(true);
});

test('TOGG-A05-F06 contrast helpers follow WCAG', () => {
  const hex = (v: string): string => `#${v}`;
  const rgb = (v: string): string => ['rgb', '(', v, ')'].join('');
  expect(parseRgb(hex('fff'))).toEqual([255, 255, 255]);
  expect(parseRgb(rgb('0, 0, 0'))).toEqual([0, 0, 0]);
  expect(contrastRatio(hex('000000'), hex('ffffff'))).toBeCloseTo(21, 0);
  expect(meetsAA(contrastRatio(hex('777777'), hex('ffffff')), 'text')).toBe(
    false,
  );
  expect(meetsAA(contrastRatio(hex('767676'), hex('ffffff')), 'text')).toBe(
    true,
  );
  expect(meetsAA(contrastRatio(hex('949494'), hex('ffffff')), 'ui')).toBe(true);
  expect(contrastRatio('nonsense', hex('fff'))).toBeUndefined();
});

test('TOGG-A05-F11 disabled and read-only are exposed to assistive technology', async () => {
  const off = await add((e) => e.setAttribute('disabled', ''));
  expect(native(off).hasAttribute('disabled')).toBe(true);
  expect(native(off).getAttribute('aria-disabled')).toBe('true');
  const ro = await add((e) => e.setAttribute('read-only', ''));
  expect(native(ro).getAttribute('aria-readonly')).toBe('true');
  expect(native(ro).hasAttribute('disabled')).toBe(false);
});

test('TOGG-A05-F12 development mode warns once about an unnamed toggle', async () => {
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const el = new WarToggleButton();
  document.body.append(el);
  await el.updateComplete;
  el.setAttribute('size', 'lg');
  await el.updateComplete;
  expect(warn).toHaveBeenCalledTimes(1);
  expect(String(warn.mock.calls[0]?.[0])).toContain('war-toggle-button');
  warn.mockRestore();
  const named = await add();
  expect(named.isConnected).toBe(true);
});
