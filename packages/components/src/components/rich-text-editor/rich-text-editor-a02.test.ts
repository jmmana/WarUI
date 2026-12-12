import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { doc, make, para, surface } from './rte-test-kit.js';
import type { WarRichTextEditor } from './war-rich-text-editor.js';

beforeEach(() => vi.useRealTimers());
afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  vi.useRealTimers();
});

/** Fires a cancelable keydown on the editing surface. */
function key(
  el: WarRichTextEditor,
  k: string,
  mods: Partial<KeyboardEventInit> = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key: k,
    cancelable: true,
    bubbles: true,
    ...mods,
  });
  surface(el).dispatchEvent(event);
  return event;
}
/** The marks of each text run of the first block, as `text:mark,mark`. */
const runs = (el: WarRichTextEditor, block = 0): string[] =>
  (el.getValue().content?.[block]?.content ?? []).map(
    (c) => `${c.text}:${(c.marks ?? []).map((m) => m.type).join(',')}`,
  );
const button = (el: WarRichTextEditor, name: string): HTMLButtonElement =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(
    `button[data-command="${name}"]`,
  )!;
const two = doc(para('Hello world'), para('Second line'));

test('RICH-A02-F01 bold toggles on and off with button and shortcut, with pressed state and one undo step', async () => {
  const el = await make({
    defaultValue: two,
    toolbar: ['bold'],
    platform: 'windows',
  });
  expect(el.shadowRoot!.querySelectorAll('.toolbar button')).toHaveLength(1);
  expect(button(el, 'bold').getAttribute('aria-label')).toBe('Bold');
  expect(button(el, 'bold').getAttribute('aria-pressed')).toBe('false');
  el.setSelection(1, 6);
  button(el, 'bold').click();
  await el.updateComplete;
  expect(runs(el)).toEqual(['Hello:bold', ' world:']);
  expect(button(el, 'bold').getAttribute('aria-pressed')).toBe('true');
  // the shortcut toggles it off again, and the browser default is suppressed
  const ev = key(el, 'b', { ctrlKey: true });
  expect(ev.defaultPrevented).toBe(true);
  await el.updateComplete;
  expect(runs(el)).toEqual(['Hello world:']);
  expect(button(el, 'bold').getAttribute('aria-pressed')).toBe('false');
  // a toggle spanning two paragraphs wraps every text node, one undo restores
  el.setSelection(3, 16);
  const before = el.hash;
  button(el, 'bold').click();
  expect(runs(el, 0)).toEqual(['He:', 'llo world:bold']);
  expect(runs(el, 1)).toEqual(['Se:bold', 'cond line:']);
  expect(el.undo()).toBe(true);
  expect(el.hash).toBe(before);
  // Cmd+B on macOS runs the same command; Ctrl+B does not
  el.platform = 'mac';
  el.setSelection(1, 6);
  expect(key(el, 'b', { ctrlKey: true }).defaultPrevented).toBe(false);
  expect(runs(el)).toEqual(['Hello world:']);
  expect(key(el, 'b', { metaKey: true }).defaultPrevented).toBe(true);
  expect(runs(el)).toEqual(['Hello:bold', ' world:']);
});

test('RICH-A02-F01 bold exposes aria-keyshortcuts, an output tag choice and a shortcut switch', async () => {
  const el = await make({
    defaultValue: two,
    toolbar: ['bold'],
    platform: 'windows',
  });
  expect(button(el, 'bold').getAttribute('aria-keyshortcuts')).toBe(
    'Control+B',
  );
  el.platform = 'mac';
  await el.updateComplete;
  expect(button(el, 'bold').getAttribute('aria-keyshortcuts')).toBe('Meta+B');
  el.setSelection(1, 6);
  el.toggleMark('bold');
  expect(el.toHTML()).toContain('<strong>Hello</strong>');
  el.markOptions = { bold: { outputTag: 'b' } };
  expect(el.toHTML()).toContain('<b>Hello</b>');
  expect(el.getValue().content![0]!.content![0]!.marks).toEqual([
    { type: 'bold' },
  ]);
  // whitespace-only selections and a disabled shortcut
  el.markOptions = { bold: { shortcut: false } };
  await el.updateComplete;
  expect(button(el, 'bold').hasAttribute('aria-keyshortcuts')).toBe(false);
  el.setSelection(1, 6);
  el.toggleMark('bold');
  const ev = key(el, 'b', { metaKey: true });
  expect(ev.defaultPrevented).toBe(false);
});
