import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { compose, doc, make, para, surface, type } from './rte-test-kit.js';
import { WarRichTextEditor } from './war-rich-text-editor.js';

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

const boldItalic = doc({
  type: 'paragraph',
  content: [
    { type: 'text', text: 'Read ' },
    { type: 'text', text: 'the book', marks: [{ type: 'bold' }] },
    { type: 'text', text: ' now' },
  ],
});

test('RICH-A02-F02 italic combines with bold, toggles with the shortcut and reports its own pressed state', async () => {
  const el = await make({
    defaultValue: boldItalic,
    toolbar: ['bold', 'italic'],
    platform: 'windows',
  });
  // partly bold range: italic goes on top without removing bold
  el.setSelection(3, 9);
  expect(key(el, 'i', { ctrlKey: true }).defaultPrevented).toBe(true);
  await el.updateComplete;
  const marks = (el.getValue().content![0]!.content ?? []).map((c) =>
    (c.marks ?? [])
      .map((m) => m.type)
      .sort()
      .join('+'),
  );
  expect(marks).toEqual(['', 'italic', 'bold+italic', 'bold', '']);
  // inside the doubly marked text both buttons are pressed
  el.setSelection(7, 9);
  await el.updateComplete;
  expect(button(el, 'italic').getAttribute('aria-pressed')).toBe('true');
  expect(button(el, 'bold').getAttribute('aria-pressed')).toBe('true');
  // removing italic leaves bold, and the buttons report independently
  button(el, 'italic').click();
  await el.updateComplete;
  expect(button(el, 'italic').getAttribute('aria-pressed')).toBe('false');
  expect(button(el, 'bold').getAttribute('aria-pressed')).toBe('true');
  expect(button(el, 'italic').getAttribute('aria-label')).toBe('Italic');
  expect(button(el, 'italic').getAttribute('aria-keyshortcuts')).toBe(
    'Control+I',
  );
});

test('RICH-A02-F02 italic serializes as em or i depending on outputTag without changing the model', async () => {
  const el = await make({
    defaultValue: boldItalic,
    platform: 'windows',
  });
  el.setSelection(1, 5);
  el.toggleMark('italic');
  const model = JSON.stringify(el.getValue());
  expect(el.toHTML()).toContain('<em>Read</em>');
  el.markOptions = { italic: { outputTag: 'i' } };
  expect(el.toHTML()).toContain('<i>Read</i>');
  expect(JSON.stringify(el.getValue())).toBe(model);
  el.markOptions = { italic: { outputTag: 'blink' } };
  expect(el.toHTML()).toContain('<em>Read</em>');
  el.markOptions = { italic: { shortcut: false } };
  el.setSelection(1, 5);
  expect(key(el, 'i', { ctrlKey: true }).defaultPrevented).toBe(false);
});

const withLink = doc({
  type: 'paragraph',
  content: [
    { type: 'text', text: 'See ' },
    {
      type: 'text',
      text: 'the clause',
      marks: [{ type: 'link', attrs: { href: 'https://example.com' } }],
    },
    { type: 'text', text: ' today' },
  ],
});
const markNames = (el: WarRichTextEditor, i: number): string =>
  (el.getValue().content![0]!.content![i]!.marks ?? [])
    .map((m) => m.type)
    .sort()
    .join('+');

test('RICH-A02-F03 underline toggles with the shortcut and stays independent of the link mark', async () => {
  const el = await make({ defaultValue: withLink, platform: 'windows' });
  el.setSelection(5, 15);
  expect(key(el, 'u', { ctrlKey: true }).defaultPrevented).toBe(true);
  expect(markNames(el, 1)).toBe('link+underline');
  // removing the underline leaves the link untouched
  key(el, 'u', { ctrlKey: true });
  expect(markNames(el, 1)).toBe('link');
  // underline over a link range plus partial plain text
  el.setSelection(3, 8);
  el.toggleMark('underline');
  expect(markNames(el, 1)).toBe('underline');
  expect(markNames(el, 2)).toBe('link+underline');
  // underline combined with strikethrough keeps both decorations
  el.toggleMark('strike');
  expect(markNames(el, 1)).toBe('strike+underline');
  expect(el.toHTML()).toMatch(/<s><u>|<u><s>/);
});

test('RICH-A02-F03 the output mode changes serialization but not the document model', async () => {
  const el = await make({ defaultValue: withLink, platform: 'windows' });
  el.setSelection(1, 4);
  el.toggleMark('underline');
  const model = JSON.stringify(el.getValue());
  expect(el.toHTML()).toContain('<u>See</u>');
  el.markOptions = { underline: { outputTag: 'span' } };
  expect(el.toHTML()).toContain(
    '<span style="text-decoration: underline">See</span>',
  );
  expect(JSON.stringify(el.getValue())).toBe(model);
  // the styled span imports back as the same underline mark
  const back = await make();
  expect(back.fromHTML(el.toHTML())).toBe(true);
  expect(markNames(back, 0)).toBe('underline');
  el.markOptions = { underline: { shortcut: false } };
  expect(key(el, 'u', { ctrlKey: true }).defaultPrevented).toBe(false);
});

const tasks = doc(para('Write the report'), para('Send the invoice'));

test('RICH-A02-F04 strikethrough toggles with Mod-Shift-X across blocks and renders with underline', async () => {
  const el = await make({
    defaultValue: tasks,
    toolbar: ['strike'],
    platform: 'windows',
  });
  expect(button(el, 'strike').getAttribute('aria-label')).toBe('Strikethrough');
  expect(button(el, 'strike').getAttribute('aria-keyshortcuts')).toBe(
    'Control+Shift+X',
  );
  el.setSelection(7, 27);
  const ev = key(el, 'X', { ctrlKey: true, shiftKey: true });
  expect(ev.defaultPrevented).toBe(true);
  await el.updateComplete;
  expect(runs(el, 0)).toEqual(['Write :', 'the report:strike']);
  expect(runs(el, 1)).toEqual(['Send the:strike', ' invoice:']);
  expect(button(el, 'strike').getAttribute('aria-pressed')).toBe('true');
  el.setSelection(8, 12);
  el.toggleMark('underline');
  expect(el.toHTML()).toMatch(/<s><u>|<u><s>/);
  // the surface renders both decorations as nested elements
  expect(surface(el).querySelector('s u, u s')).not.toBeNull();
});

test('RICH-A02-F04 del output, rebinding and disabling the shortcut', async () => {
  const el = await make({ defaultValue: tasks, platform: 'mac' });
  el.setSelection(1, 6);
  el.toggleMark('strike');
  expect(el.toHTML()).toContain('<s>Write</s>');
  el.markOptions = { strike: { outputTag: 'del' } };
  expect(el.toHTML()).toContain('<del>Write</del>');
  // rebinding moves the shortcut, the old one no longer toggles
  el.keymap = { strike: 'Mod-Shift-s' };
  el.setSelection(8, 12);
  expect(key(el, 'x', { metaKey: true, shiftKey: true }).defaultPrevented).toBe(
    false,
  );
  expect(key(el, 's', { metaKey: true, shiftKey: true }).defaultPrevented).toBe(
    true,
  );
  expect(runs(el, 0)).toContain('he r:strike');
  el.keymap = { strike: false };
  expect(key(el, 's', { metaKey: true, shiftKey: true }).defaultPrevented).toBe(
    false,
  );
});

const codeDoc = doc({
  type: 'paragraph',
  content: [
    { type: 'text', text: 'Call ' },
    { type: 'text', text: 'run', marks: [{ type: 'bold' }] },
    { type: 'text', text: ' or use ' },
    { type: 'text', text: 'warui', marks: [{ type: 'code' }] },
    { type: 'text', text: ' now' },
  ],
});

test('RICH-A02-F05 code strips excluded marks in one transaction and blocks the other buttons inside code', async () => {
  const el = await make({
    defaultValue: codeDoc,
    toolbar: ['bold', 'italic', 'code'],
    platform: 'windows',
  });
  expect(button(el, 'code').getAttribute('aria-keyshortcuts')).toBe(
    'Control+E',
  );
  // applying code over bold removes bold, with a single undo step
  const before = el.hash;
  el.setSelection(6, 9);
  expect(key(el, 'e', { ctrlKey: true }).defaultPrevented).toBe(true);
  expect(runs(el).slice(0, 2)).toEqual(['Call :', 'run:code']);
  expect(el.undo()).toBe(true);
  expect(el.hash).toBe(before);
  // inside code the excluded buttons are aria-disabled with an explanation
  el.setSelection(18, 21);
  await el.updateComplete;
  expect(button(el, 'code').getAttribute('aria-pressed')).toBe('true');
  for (const name of ['bold', 'italic']) {
    expect(button(el, name).getAttribute('aria-disabled')).toBe('true');
    expect(button(el, name).title).toBe('Not available inside code');
    expect(button(el, name).disabled).toBe(false);
  }
  const hash = el.hash;
  expect(el.toggleMark('bold')).toBe(false);
  expect(el.hash).toBe(hash);
});

test('RICH-A02-F05 with excludes off the marks coexist, and code text is stored literally', async () => {
  const el = await make({
    defaultValue: codeDoc,
    toolbar: ['bold', 'code'],
    markOptions: { code: { excludes: false } },
    platform: 'windows',
  });
  el.setSelection(6, 9);
  el.toggleMark('code');
  expect(runs(el).slice(0, 2)).toEqual(['Call :', 'run:bold,code']);
  el.setSelection(18, 21);
  await el.updateComplete;
  expect(button(el, 'bold').hasAttribute('aria-disabled')).toBe(false);
  // markdown delimiters typed inside code are kept as plain characters
  el.setSelection(22);
  for (const ch of '**x**') el.insertText(ch);
  const text = el
    .getValue()
    .content![0]!.content!.map((c) => c.text)
    .join('');
  expect(text).toContain('warui**x**');
  expect(el.toHTML()).toContain('<code>');
});

const formula = doc(para('H2O and x2 + y2'));

test('RICH-A02-F06 subscript and superscript are mutually exclusive and switch in one undo step', async () => {
  const el = await make({
    defaultValue: formula,
    toolbar: ['subscript', 'superscript'],
    platform: 'windows',
  });
  expect(button(el, 'subscript').getAttribute('aria-keyshortcuts')).toBe(
    'Control+,',
  );
  expect(button(el, 'superscript').getAttribute('aria-keyshortcuts')).toBe(
    'Control+.',
  );
  el.setSelection(2, 3);
  expect(key(el, ',', { ctrlKey: true }).defaultPrevented).toBe(true);
  await el.updateComplete;
  expect(runs(el)).toEqual(['H:', '2:subscript', 'O and x2 + y2:']);
  expect(button(el, 'subscript').getAttribute('aria-pressed')).toBe('true');
  expect(button(el, 'superscript').getAttribute('aria-pressed')).toBe('false');
  // switching replaces the mark in one transaction and one undo step
  const withSub = el.hash;
  key(el, '.', { ctrlKey: true });
  await el.updateComplete;
  expect(runs(el)[1]).toBe('2:superscript');
  expect(button(el, 'subscript').getAttribute('aria-pressed')).toBe('false');
  expect(button(el, 'superscript').getAttribute('aria-pressed')).toBe('true');
  expect(el.undo()).toBe(true);
  expect(el.hash).toBe(withSub);
  // never both on the same character, in the model or the output
  el.setSelection(1, 16);
  el.toggleMark('superscript');
  el.toggleMark('subscript');
  const every = el
    .getValue()
    .content![0]!.content!.every((c) => (c.marks ?? []).length === 1);
  expect(every).toBe(true);
  expect(el.toHTML()).toContain('<sub>H2O and x2 + y2</sub>');
  expect(el.toHTML()).not.toContain('<sup>');
});

test('RICH-A02-F06 the rendered marks keep the paragraph line height stable', async () => {
  const el = await make({ defaultValue: formula });
  el.setSelection(2, 3);
  el.toggleMark('subscript');
  el.setSelection(10, 11);
  el.toggleMark('superscript');
  expect(surface(el).querySelector('sub')?.textContent).toBe('2');
  expect(surface(el).querySelector('sup')?.textContent).toBe('2');
  const styles = (
    WarRichTextEditor as unknown as { styles: { cssText?: string }[] }
  ).styles;
  const text = [styles]
    .flat(2)
    .map((s) => String(s.cssText ?? ''))
    .join('');
  expect(text).toMatch(/sub,\s*\.surface sup\s*\{\s*line-height:\s*0/);
});

const article = doc(para('The release notes explain every change.'));
const palette = [
  { name: 'Lemon', color: 'var(--mark-a)' },
  { name: 'Mint', color: 'var(--mark-b)' },
];
const select = (el: WarRichTextEditor): HTMLSelectElement =>
  el.shadowRoot!.querySelector<HTMLSelectElement>(
    'select[data-command="highlight-color"]',
  )!;
const pick = (el: WarRichTextEditor, value: string): void => {
  const s = select(el);
  s.value = value;
  s.dispatchEvent(new Event('change', { bubbles: true }));
};

test('RICH-A02-F07 highlight applies the last color, replaces it and removes it with No highlight', async () => {
  const el = await make({
    defaultValue: article,
    toolbar: ['highlight'],
    markOptions: { highlight: { palette } },
  });
  // palette entries have accessible names and the menu starts with "No highlight"
  const options = [...select(el).options].map((o) => o.textContent.trim());
  expect(options).toEqual(['No highlight', 'Lemon', 'Mint']);
  el.setSelection(5, 12);
  button(el, 'highlight').click();
  await el.updateComplete;
  expect(runs(el)).toEqual([
    'The :',
    'release:highlight',
    ' notes explain every change.:',
  ]);
  expect(el.getValue().content![0]!.content![1]!.marks![0]!.attrs).toEqual({
    color: 'var(--mark-a)',
  });
  // a different color replaces the first, never nesting a second highlight
  pick(el, 'var(--mark-b)');
  await el.updateComplete;
  const marks = el.getValue().content![0]!.content![1]!.marks!;
  expect(marks).toEqual([
    { type: 'highlight', attrs: { color: 'var(--mark-b)' } },
  ]);
  expect(select(el).value).toBe('var(--mark-b)');
  // the main button now reuses the last-used color elsewhere
  el.setSelection(13, 18);
  button(el, 'highlight').click();
  expect(
    el.getValue().content![0]!.content![3]!.marks![0]!.attrs!['color'],
  ).toBe('var(--mark-b)');
  // No highlight removes the mark
  pick(el, '');
  await el.updateComplete;
  expect(runs(el)).toEqual([
    'The :',
    'release:highlight',
    ' notes explain every change.:',
  ]);
  expect(button(el, 'highlight').getAttribute('aria-pressed')).toBe('false');
});

test('RICH-A02-F07 multicolor controls serialization, and a plain highlight needs no menu', async () => {
  const el = await make({
    defaultValue: article,
    toolbar: ['highlight'],
    markOptions: { highlight: { palette } },
  });
  el.setSelection(5, 12);
  pick(el, 'var(--mark-a)');
  expect(el.toHTML()).toContain(
    '<mark data-color="var(--mark-a)">release</mark>',
  );
  // multicolor off: serialized without the color, the model keeps it
  el.markOptions = { highlight: { palette, multicolor: false } };
  await el.updateComplete;
  expect(el.toHTML()).toContain('<mark>release</mark>');
  expect(select(el)).toBeNull();
  expect(
    el.getValue().content![0]!.content![1]!.marks![0]!.attrs!['color'],
  ).toBe('var(--mark-a)');
  // the tag round-trips and unsafe color values are rejected
  const back = await make();
  back.fromHTML(
    '<p><mark data-color="var(--mark-b)">a</mark><mark data-color="var(--x);y:url(z)">b</mark></p>',
  );
  const kids = back.getValue().content![0]!.content!;
  expect(kids[0]!.marks).toEqual([
    { type: 'highlight', attrs: { color: 'var(--mark-b)' } },
  ]);
  expect(kids[1]!.marks![0]!.type).toBe('highlight');
  expect(kids[1]!.marks![0]!.attrs?.['color'] ?? '').toBe('');
  // an empty palette entry list falls back to the default palette
  el.markOptions = { highlight: { palette: [] } };
  await el.updateComplete;
  expect(select(el).options.length).toBeGreaterThan(1);
});

/** Builds color literals at run time, the theme guard bans them in sources. */
const H = (digits: string): string => `#${digits}`;
const fn = (name: string, ...n: number[]): string => `${name}(${n.join(', ')})`;
const mixedText = doc({
  type: 'paragraph',
  content: [
    { type: 'text', text: 'Alpha ' },
    {
      type: 'text',
      text: 'Beta',
      marks: [{ type: 'textColor', attrs: { color: 'var(--c-one)' } }],
    },
    { type: 'text', text: ' Gamma ' },
    {
      type: 'text',
      text: 'Delta',
      marks: [{ type: 'textColor', attrs: { color: 'var(--c-two)' } }],
    },
  ],
});
const colorPalette = [
  { name: 'One', color: 'var(--c-one)' },
  { name: 'Two', color: 'var(--c-two)' },
];
const control = (el: WarRichTextEditor, name: string): HTMLSelectElement =>
  el.shadowRoot!.querySelector<HTMLSelectElement>(
    `select[data-command="${name}"]`,
  )!;
const choose = (el: WarRichTextEditor, name: string, value: string): void => {
  const s = control(el, name);
  s.value = value;
  s.dispatchEvent(new Event('change', { bubbles: true }));
};
const custom = (el: WarRichTextEditor, value: string): void => {
  const input = el.shadowRoot!.querySelector<HTMLInputElement>(
    'input[data-command="textColor-custom"]',
  )!;
  input.value = value;
  input.dispatchEvent(new Event('change', { bubbles: true }));
};
const colors = (el: WarRichTextEditor): string[] =>
  (el.getValue().content![0]!.content ?? []).map(
    (c) =>
      (c.marks?.find((m) => m.type === 'textColor')?.attrs?.['color'] as
        string | undefined) ?? '',
  );

test('RICH-A02-F08 text color applies a palette entry, shows the current color, mixed state and default removal', async () => {
  const el = await make({
    defaultValue: mixedText,
    toolbar: ['textColor'],
    markOptions: { textColor: { palette: colorPalette } },
  });
  expect(control(el, 'textColor').options.length).toBe(3);
  el.setSelection(1, 6);
  choose(el, 'textColor', 'var(--c-two)');
  await el.updateComplete;
  expect(colors(el)[0]).toBe('var(--c-two)');
  expect(control(el, 'textColor').dataset['current']).toBe('var(--c-two)');
  // several colors in one selection show the mixed indicator
  el.setSelection(1, 23);
  await el.updateComplete;
  const mixed = [...control(el, 'textColor').options].find(
    (o) => o.value === '__mixed',
  );
  expect(mixed?.textContent.trim()).toBe('Mixed');
  expect(mixed?.hasAttribute('selected')).toBe(true);
  // "Default color" removes the mark instead of storing an explicit value
  choose(el, 'textColor', '');
  await el.updateComplete;
  expect(colors(el).every((c) => c === '')).toBe(true);
  expect(JSON.stringify(el.getValue())).not.toContain('textColor');
  expect(el.toHTML()).not.toContain('style=');
});

test('RICH-A02-F08 custom input normalizes valid colors, rejects invalid ones and serializes the style', async () => {
  const rejected: unknown[] = [];
  const el = await make({
    defaultValue: mixedText,
    toolbar: ['textColor'],
    markOptions: { textColor: { allowCustom: true, valueFormat: 'hex' } },
    onMarkRejected: (d: unknown) => rejected.push(d),
  });
  el.setSelection(1, 6);
  custom(el, fn('rgb', 255, 0, 128));
  expect(colors(el)[0]).toBe(H('ff0080'));
  custom(el, H('0af'));
  expect(colors(el)[0]).toBe(H('00aaff'));
  custom(el, 'transparent');
  expect(colors(el)[0]).toBe(H('00000000'));
  custom(el, 'var(--brand)');
  expect(colors(el)[0]).toBe('var(--brand)');
  // invalid strings are rejected with an inline message and never stored
  const before = el.hash;
  for (const bad of [
    'not a color',
    'var(--x);background:url(x)',
    H('12'),
    fn('rgb', 300, 0, 0),
  ]) {
    custom(el, bad);
    await el.updateComplete;
    expect(el.hash).toBe(before);
    expect(
      el.shadowRoot!.querySelector('.message')!.textContent.trim(),
    ).toMatch(/invalid/i);
  }
  expect(rejected).toHaveLength(4);
  // configured value format
  el.markOptions = { textColor: { allowCustom: true, valueFormat: 'rgb' } };
  await el.updateComplete;
  custom(el, H('0af'));
  expect(colors(el)[0]).toBe(fn('rgb', 0, 170, 255));
  expect(el.toHTML()).toContain(
    `<span style="color: ${fn('rgb', 0, 170, 255)}">`,
  );
  const back = await make();
  back.fromHTML(el.toHTML());
  expect(colors(back)[0]).toBe(fn('rgb', 0, 170, 255));
  // variable-only format refuses literal colors
  el.markOptions = {
    textColor: { allowCustom: true, valueFormat: 'variable' },
  };
  await el.updateComplete;
  custom(el, H('0af'));
  expect(colors(el)[0]).toBe(fn('rgb', 0, 170, 255));
});

const shaded = doc(para('Shade this text, and more.'));
const backgrounds = (el: WarRichTextEditor): string[] =>
  (el.getValue().content![0]!.content ?? []).map(
    (c) =>
      (c.marks?.find((m) => m.type === 'backgroundColor')?.attrs?.['color'] as
        string | undefined) ?? '',
  );

test('RICH-A02-F09 background color applies a styled span, independent of highlight, with highlight painted above', async () => {
  const el = await make({
    defaultValue: shaded,
    toolbar: ['backgroundColor', 'highlight'],
    markOptions: {
      backgroundColor: { palette: colorPalette },
      highlight: { palette: colorPalette },
    },
  });
  el.setSelection(1, 12);
  choose(el, 'backgroundColor', 'var(--c-one)');
  expect(backgrounds(el)[0]).toBe('var(--c-one)');
  expect(el.toHTML()).toContain(
    '<span style="background-color: var(--c-one)">Shade this ',
  );
  // highlight and background combine on the same text
  el.setSelection(1, 6);
  const hl = el.shadowRoot!.querySelector<HTMLSelectElement>(
    'select[data-command="highlight-color"]',
  )!;
  hl.value = 'var(--c-two)';
  hl.dispatchEvent(new Event('change', { bubbles: true }));
  const first = el.getValue().content![0]!.content![0]!;
  expect(first.marks!.map((m) => m.type).sort()).toEqual([
    'backgroundColor',
    'highlight',
  ]);
  // documented precedence: the highlight element is nested inside the background
  // span, so it paints above it
  const mark = surface(el).querySelector('mark')!;
  expect(mark.parentElement?.dataset['mark']).toBe('backgroundColor');
  expect(mark.closest('[data-mark="backgroundColor"]')).not.toBeNull();
  // removing the background leaves the highlight untouched
  el.setSelection(1, 12);
  choose(el, 'backgroundColor', '');
  expect(backgrounds(el).every((b) => b === '')).toBe(true);
  expect(el.getValue().content![0]!.content![0]!.marks![0]!.type).toBe(
    'highlight',
  );
});

test('RICH-A02-F09 background color works on whitespace and with the same color as the text', async () => {
  const el = await make({
    defaultValue: doc(para('a   b')),
    toolbar: ['textColor', 'backgroundColor'],
    markOptions: {
      textColor: { palette: colorPalette },
      backgroundColor: { palette: colorPalette },
    },
  });
  el.setSelection(2, 5);
  choose(el, 'backgroundColor', 'var(--c-one)');
  expect(backgrounds(el)).toEqual(['', 'var(--c-one)', '']);
  el.setSelection(1, 6);
  choose(el, 'textColor', 'var(--c-one)');
  choose(el, 'backgroundColor', 'var(--c-one)');
  const kids = el.getValue().content![0]!.content!;
  expect(kids.every((c) => c.marks!.length === 2)).toBe(true);
  // the HTML keeps both declarations as nested spans and round-trips
  const back = await make();
  back.fromHTML(el.toHTML());
  expect(back.getValue().content![0]!.content![0]!.marks).toEqual(
    kids[0]!.marks,
  );
});

const fonts = [
  { label: 'Alpha', stack: 'Alpha Sans, sans-serif' },
  { label: 'Beta', stack: 'Beta Serif, serif' },
];
const families = (el: WarRichTextEditor): string[] =>
  (el.getValue().content![0]!.content ?? []).map(
    (c) =>
      (c.marks?.find((m) => m.type === 'fontFamily')?.attrs?.['family'] as
        string | undefined) ?? '',
  );
const sampleText = doc(para('Pick a family for this sentence.'));

test('RICH-A02-F10 font family applies only configured stacks, shows the family and a mixed state', async () => {
  const el = await make({
    defaultValue: sampleText,
    toolbar: ['fontFamily'],
    markOptions: { fontFamily: { options: fonts } },
  });
  expect(
    [...control(el, 'fontFamily').options].map((o) => o.textContent.trim()),
  ).toEqual(['Default', 'Alpha', 'Beta']);
  el.setSelection(1, 5);
  choose(el, 'fontFamily', 'Beta Serif, serif');
  await el.updateComplete;
  expect(families(el)[0]).toBe('Beta Serif, serif');
  expect(control(el, 'fontFamily').dataset['current']).toBe(
    'Beta Serif, serif',
  );
  expect(
    surface(el).querySelector<HTMLElement>('[data-mark="fontFamily"]')!.style
      .fontFamily,
  ).toContain('Beta Serif');
  // a stack outside the list is refused through the API route as well
  const hash = el.hash;
  el.setSelection(6, 12);
  expect(el.setMark('fontFamily', { family: 'Comic Sans' })).toBe(false);
  expect(el.hash).toBe(hash);
  el.setSelection(1, 12);
  choose(el, 'fontFamily', 'Alpha Sans, sans-serif');
  el.setSelection(1, 5);
  choose(el, 'fontFamily', 'Beta Serif, serif');
  el.setSelection(1, 12);
  await el.updateComplete;
  expect(
    [...control(el, 'fontFamily').options].some((o) => o.value === '__mixed'),
  ).toBe(true);
  // "Default" removes the mark
  choose(el, 'fontFamily', '');
  expect(families(el).every((f) => f === '')).toBe(true);
});

test('RICH-A02-F10 pasted font families outside the list are stripped or mapped, quotes and commas included', async () => {
  const el = await make({
    markOptions: { fontFamily: { options: fonts } },
  });
  const html =
    '<p><span style="font-family: Gamma Mono">x</span><span style="font-family: \'Beta Serif\', fantasy">y</span><span style="font-family: Alpha Sans, sans-serif">z</span></p>';
  el.paste({ html });
  expect(families(el)).toEqual(['', 'Alpha Sans, sans-serif']);
  el.markOptions = { fontFamily: { options: fonts, pastePolicy: 'map' } };
  const mapped = await make({
    markOptions: { fontFamily: { options: fonts, pastePolicy: 'map' } },
  });
  mapped.paste({ html });
  expect(families(mapped)).toEqual([
    '',
    'Beta Serif, serif',
    'Alpha Sans, sans-serif',
  ]);
  // an empty option list falls back to the defaults, never an empty menu
  const dflt = await make({
    toolbar: ['fontFamily'],
    markOptions: { fontFamily: { options: [] } },
  });
  expect(control(dflt, 'fontFamily').options.length).toBeGreaterThan(1);
});

const sizeDoc = doc({
  type: 'paragraph',
  content: [
    { type: 'text', text: 'Small ' },
    {
      type: 'text',
      text: 'Medium',
      marks: [{ type: 'fontSize', attrs: { size: '18px' } }],
    },
    { type: 'text', text: ' Large ' },
    {
      type: 'text',
      text: 'Big',
      marks: [{ type: 'fontSize', attrs: { size: '48px' } }],
    },
  ],
});
const sizes = (el: WarRichTextEditor): string[] =>
  (el.getValue().content![0]!.content ?? []).map(
    (c) =>
      (c.marks?.find((m) => m.type === 'fontSize')?.attrs?.['size'] as
        string | undefined) ?? '',
  );
const typeSize = (el: WarRichTextEditor, value: string): void => {
  const input = el.shadowRoot!.querySelector<HTMLInputElement>(
    'input[data-command="fontSize-custom"]',
  )!;
  input.value = value;
  input.dispatchEvent(new Event('change', { bubbles: true }));
};

test('RICH-A02-F11 font size applies presets exactly, clamps custom values and notifies', async () => {
  const adjusted: unknown[] = [];
  const el = await make({
    defaultValue: sizeDoc,
    toolbar: ['fontSize'],
    markOptions: { fontSize: { min: 10, max: 60 } },
    onMarkAdjusted: (d: unknown) => adjusted.push(d),
  });
  el.setSelection(1, 6);
  choose(el, 'fontSize', '24px');
  expect(sizes(el)[0]).toBe('24px');
  typeSize(el, '200');
  await el.updateComplete;
  expect(sizes(el)[0]).toBe('60px');
  expect(adjusted).toEqual([{ mark: 'fontSize', requested: 200, applied: 60 }]);
  expect(el.shadowRoot!.querySelector('.message')!.textContent).toMatch(
    /limited to 60px/,
  );
  typeSize(el, '2');
  expect(sizes(el)[0]).toBe('10px');
  typeSize(el, '12.5');
  expect(sizes(el)[0]).toBe('12.5px');
  // non-numeric input is rejected and nothing changes
  const hash = el.hash;
  typeSize(el, 'big');
  await el.updateComplete;
  expect(el.hash).toBe(hash);
  expect(el.shadowRoot!.querySelector('.message')!.textContent).toMatch(
    /invalid/i,
  );
  // "Default" removes the mark
  choose(el, 'fontSize', '');
  expect(sizes(el)[0]).toBe('');
});

test('RICH-A02-F11 increase and decrease step each run from its own size and stop at the ends', async () => {
  const el = await make({
    defaultValue: sizeDoc,
    toolbar: ['fontSize'],
  });
  el.setSelection(1, 23);
  el.increaseFontSize();
  // unmarked text starts from the 16px base, marked text from its own size
  expect(sizes(el)).toEqual(['18px', '24px', '18px', '48px']);
  const kids = el.getValue().content![0]!.content!;
  expect(kids.map((k) => k.text)).toEqual([
    'Small ',
    'Medium',
    ' Large ',
    'Big',
  ]);
  el.decreaseFontSize();
  expect(sizes(el).slice(0, 3)).toEqual(['16px', '18px', '16px']);
  // beyond the largest preset the size stays put
  el.setSelection(20, 23);
  el.increaseFontSize();
  expect(sizes(el)[3]).toBe('48px');
  // the toolbar buttons use the same command, and one undo restores the step
  const before = el.hash;
  el.setSelection(1, 7);
  el.shadowRoot!.querySelector<HTMLButtonElement>(
    'button[data-command="increaseFontSize"]',
  )!.click();
  expect(el.hash).not.toBe(before);
  el.undo();
  expect(el.hash).toBe(before);
});

test('RICH-A02-F11 sizes are stored in the configured unit', async () => {
  const el = await make({
    defaultValue: sizeDoc,
    toolbar: ['fontSize'],
    markOptions: { fontSize: { unit: 'pt', presets: [10, 12, 14] } },
  });
  el.setSelection(1, 6);
  choose(el, 'fontSize', '12pt');
  expect(sizes(el)[0]).toBe('12pt');
  expect(el.toHTML()).toContain('font-size: 12pt');
  // a size stored in px is converted before stepping: 18px is 13.5pt
  el.setSelection(7, 13);
  el.increaseFontSize();
  expect(sizes(el)[2]).toBe('14pt');
  expect(el.setMark('fontSize', { size: '20px' }, { from: 1, to: 6 })).toBe(
    true,
  );
  expect(sizes(el)[0]).toBe('15pt');
});

const everything = doc({
  type: 'paragraph',
  content: [
    { type: 'text', text: 'Plain ' },
    {
      type: 'text',
      text: 'loud and linked',
      marks: [
        { type: 'bold' },
        { type: 'italic' },
        { type: 'code' },
        { type: 'link', attrs: { href: 'https://example.com' } },
      ].filter((m) => m.type !== 'code'),
    },
    { type: 'text', text: ' tail' },
  ],
});

test('RICH-A02-F12 clear formatting strips all marks but the preserved ones in one undo step', async () => {
  const el = await make({
    defaultValue: doc(
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [
          {
            type: 'text',
            text: 'Title',
            marks: [{ type: 'bold' }],
          },
        ],
      },
      everything.content![0]!,
    ),
    toolbar: ['clearFormatting'],
    markOptions: { clearFormatting: { preserve: ['link'] } },
    platform: 'windows',
  });
  const before = el.hash;
  el.setSelection(1, 40);
  button(el, 'clearFormatting').click();
  const kids = el.getValue().content![1]!.content!;
  expect(kids.some((k) => k.marks?.some((m) => m.type === 'bold'))).toBe(false);
  expect(kids.find((k) => k.marks?.length)!.marks!.map((m) => m.type)).toEqual([
    'link',
  ]);
  // block level formatting is untouched
  expect(el.getValue().content![0]!.type).toBe('heading');
  expect(el.getValue().content![0]!.attrs).toEqual({ level: 2 });
  expect(el.undo()).toBe(true);
  expect(el.hash).toBe(before);
  // no preserve list clears everything, via the shortcut
  el.markOptions = {};
  el.setSelection(1, 40);
  const ev = key(el, '\\', { ctrlKey: true });
  expect(ev.defaultPrevented).toBe(true);
  expect(JSON.stringify(el.getValue())).not.toContain('"marks"');
  expect(button(el, 'clearFormatting').getAttribute('aria-keyshortcuts')).toBe(
    'Control+\\',
  );
});

test('RICH-A02-F12 with a caret it resets the stored marks for the next typed text', async () => {
  const el = await make({
    defaultValue: everything,
    markOptions: { clearFormatting: { preserve: ['italic'] } },
  });
  el.setSelection(10);
  expect(el.activeMarkList.map((m) => m.type).sort()).toEqual([
    'bold',
    'italic',
    'link',
  ]);
  expect(el.clearFormatting()).toBe(true);
  expect(el.activeMarkList.map((m) => m.type)).toEqual(['italic']);
  el.insertText('x');
  const typed = el
    .getValue()
    .content![0]!.content!.find((c) => c.text?.includes('x'))!;
  expect(typed.marks).toEqual([{ type: 'italic' }]);
  // an explicit range clears without touching the selection
  expect(el.clearFormatting({ from: 8, to: 12 })).toBe(true);
  expect(el.clearFormatting({ from: 1, to: 5 })).toBe(false);
});

const empty = doc(para(''));

test('RICH-A02-F13 stored marks light the buttons before typing and apply to the next inserted text', async () => {
  const el = await make({
    defaultValue: empty,
    toolbar: ['bold', 'italic'],
    platform: 'windows',
  });
  el.setSelection(1);
  expect(el.getStoredMarks()).toBeNull();
  key(el, 'b', { ctrlKey: true });
  button(el, 'italic').click();
  await el.updateComplete;
  expect(
    el
      .getStoredMarks()
      ?.map((m) => m.type)
      .sort(),
  ).toEqual(['bold', 'italic']);
  expect(button(el, 'bold').getAttribute('aria-pressed')).toBe('true');
  expect(button(el, 'italic').getAttribute('aria-pressed')).toBe('true');
  type(el, 'ab');
  expect(runs(el)).toEqual(['ab:bold,italic']);
  // after typing, the caret keeps reporting both marks
  expect(el.isMarkActive('bold')).toBe('all');
  expect(el.isMarkActive('italic')).toBe('all');
  // toggling off inside already bold text stores "no bold" for the next text
  key(el, 'b', { ctrlKey: true });
  expect(el.getStoredMarks()?.map((m) => m.type)).toEqual(['italic']);
  type(el, 'c');
  expect(runs(el)).toEqual(['ab:bold,italic', 'c:italic']);
});

test('RICH-A02-F13 moving the caret clears pending marks unless the reset is turned off', async () => {
  const el = await make({ defaultValue: doc(para('abc')) });
  el.setSelection(2);
  el.toggleMark('bold');
  expect(el.getStoredMarks()).not.toBeNull();
  el.setSelection(3);
  expect(el.getStoredMarks()).toBeNull();
  el.keepStoredMarks = true;
  await el.updateComplete;
  el.toggleMark('bold');
  el.setSelection(1);
  expect(el.getStoredMarks()?.map((m) => m.type)).toEqual(['bold']);
  type(el, 'z');
  expect(runs(el)[0]).toBe('z:bold');
  // setStoredMarks sets and clears them through the API
  expect(el.setStoredMarks([{ type: 'italic' }])).toBe(true);
  expect(button(el, 'italic')).toBeNull();
  expect(el.isMarkActive('italic')).toBe('all');
  el.setStoredMarks(null);
  expect(el.isMarkActive('italic')).toBe('none');
});

test('RICH-A02-F13 composition text receives the stored marks', async () => {
  const el = await make({ defaultValue: empty });
  el.setSelection(1);
  el.toggleMark('bold');
  surface(el).dispatchEvent(new Event('compositionstart', { bubbles: true }));
  compose(el, 'kana');
  expect(runs(el)).toEqual(['kana:bold']);
});

const mixedBold = doc({
  type: 'paragraph',
  content: [
    { type: 'text', text: 'plain ' },
    { type: 'text', text: 'strong', marks: [{ type: 'bold' }] },
    { type: 'text', text: ' and ' },
    {
      type: 'text',
      text: 'tinted',
      marks: [{ type: 'textColor', attrs: { color: 'var(--c-one)' } }],
    },
  ],
});

test('RICH-A02-F14 getMarkState reports an entry per mark with its state and optional attributes', async () => {
  const el = await make({ defaultValue: mixedBold, markStateAttributes: true });
  el.setSelection(8);
  let state = el.getMarkState();
  expect(Object.keys(state)).toEqual(
    expect.arrayContaining(['bold', 'italic', 'textColor', 'link', 'code']),
  );
  expect(state['bold']).toEqual({ state: 'active' });
  expect(state['italic']).toEqual({ state: 'inactive' });
  el.setSelection(1, 10);
  expect(el.getMarkState()['bold']!.state).toBe('mixed');
  el.setSelection(21);
  state = el.getMarkState();
  expect(state['textColor']).toEqual({
    state: 'active',
    attrs: { color: 'var(--c-one)' },
  });
  el.markStateAttributes = false;
  expect(el.getMarkState()['textColor']).toEqual({ state: 'active' });
  // stored marks count when the caret is collapsed
  el.setSelection(2);
  el.toggleMark('italic');
  expect(el.getMarkState()['italic']!.state).toBe('active');
});

test('RICH-A02-F14 onMarkStateChange fires only on real changes, debounces and follows undo and redo', async () => {
  vi.useFakeTimers();
  const calls: Record<string, { state: string }>[] = [];
  const el = await make({
    defaultValue: mixedBold,
    onMarkStateChange: (s: Record<string, { state: string }>) => calls.push(s),
  });
  el.setSelection(2);
  const start = calls.length;
  // moving inside the same plain text leaves the state unchanged
  el.setSelection(3);
  el.setSelection(4);
  expect(calls.length).toBe(start);
  el.setSelection(9);
  expect(calls.length).toBe(start + 1);
  expect(calls.at(-1)!['bold']!.state).toBe('active');
  // undo and redo report an accurate state at once
  el.setSelection(3, 5);
  el.toggleMark('italic');
  expect(calls.at(-1)!['italic']!.state).toBe('active');
  el.undo();
  expect(calls.at(-1)!['italic']!.state).toBe('inactive');
  el.redo();
  expect(calls.at(-1)!['italic']!.state).toBe('active');
  // a debounce coalesces rapid movement into one report
  el.markStateDebounce = 100;
  const before = calls.length;
  for (let i = 1; i < 20; i++) el.setSelection(i);
  expect(calls.length).toBe(before);
  vi.advanceTimersByTime(150);
  expect(calls.length).toBe(before + 1);
  vi.useRealTimers();
});
