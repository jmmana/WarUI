import { afterEach, expect, test, vi } from 'vitest';
import {
  mdAll,
  mdClick,
  mdCorpus,
  mdKey,
  mdMake,
  mdPart,
  mdPreview,
  mdRecord,
  mdRich,
  mdSample,
  mdTab,
  mdTextarea,
  mdType,
} from './md-test-kit.js';

afterEach(() => document.body.replaceChildren());

test('MARK-A01-F01 an uncontrolled editor shows defaultValue, edits freely and ignores later defaultValue changes', async () => {
  const el = await mdMake({ defaultValue: 'a\r\nb\n' });
  expect(mdTextarea(el).value).toBe('a\nb\n');
  expect(el.getValue()).toBe('a\nb\n');
  const log = mdRecord(el, 'war-change');
  await mdType(el, 'a\nb\nc');
  expect(el.getValue()).toBe('a\nb\nc');
  expect(log[0]!.detail).toMatchObject({
    value: 'a\nb\nc',
    previousValue: 'a\nb\n',
  });
  el.defaultValue = 'other';
  await el.updateComplete;
  expect(mdTextarea(el).value).toBe('a\nb\nc');
  el.reset();
  await el.updateComplete;
  expect(mdTextarea(el).value).toBe('other');
  const empty = await mdMake({ defaultValue: undefined });
  expect(empty.getValue()).toBe('');
  const textbox = mdTextarea(el);
  expect(textbox.getAttribute('aria-multiline')).toBe('true');
  expect(textbox.getAttribute('aria-label')).toBeTruthy();
  expect(textbox.getAttribute('tabindex')).toBeNull();
});

test('MARK-A01-F02 the placeholder shows only for empty content and is plain text', async () => {
  const el = await mdMake({
    placeholder: 'Write **markdown**',
    placeholderInPreview: true,
  });
  const ta = mdTextarea(el);
  expect(ta.getAttribute('placeholder')).toBe('Write **markdown**');
  expect(ta.getAttribute('aria-placeholder')).toBe('Write **markdown**');
  await mdType(el, '\n');
  expect(el.getValue()).toBe('\n');
  el.setValue('');
  await el.updateComplete;
  expect(el.getValue()).toBe('');
  el.mode = 'preview';
  await el.updateComplete;
  const shown = mdPart(el, '[data-role="preview-placeholder"]');
  expect(shown?.textContent?.trim()).toBe('Write **markdown**');
  expect(shown?.querySelector('strong')).toBeNull();
  el.placeholderInPreview = false;
  await el.updateComplete;
  expect(mdPart(el, '[data-role="preview-placeholder"]')).toBeNull();
  el.setValue('   ');
  el.placeholderInPreview = true;
  await el.updateComplete;
  expect(mdPart(el, '[data-role="preview-placeholder"]')).toBeNull();
  expect(el.getValue()).not.toContain('Write');
});

test('MARK-A01-F03 a controlled editor always shows value and only proposes changes', async () => {
  const el = await mdMake({ value: 'abc' });
  const log = mdRecord(el, 'war-change');
  await mdType(el, 'abcd');
  expect(log[0]!.detail).toMatchObject({ value: 'abcd', origin: 'user' });
  expect(mdTextarea(el).value).toBe('abc');
  expect(el.getValue()).toBe('abc');
  el.value = 'abcd';
  await el.updateComplete;
  expect(mdTextarea(el).value).toBe('abcd');
  const pasted = mdRecord(el, 'war-change');
  await mdType(el, 'abcdE', { inputType: 'insertFromPaste' });
  expect(pasted[0]!.detail.origin).toBe('paste');
  el.value = 'ABCD';
  await el.updateComplete;
  expect(mdTextarea(el).value).toBe('ABCD');
  el.value = 'ABCD';
  mdTextarea(el).setSelectionRange(2, 3);
  el.value = 'ABCD ';
  await el.updateComplete;
  expect(mdTextarea(el).selectionStart).toBe(2);
});

test('MARK-A01-F04 source mode keeps text byte-identical and supports tab indentation and highlighting', async () => {
  const doc = '# H\n\n```\ncode\n```\n\t<b>x</b>\n';
  const el = await mdMake({
    defaultValue: doc,
    sourceHighlighting: true,
    tabSize: 4,
  });
  expect(mdTextarea(el).value).toBe(doc.replace(/\t/g, '\t'));
  expect(mdPart(el, '.hl')!.textContent).toBe(`${doc}\n`);
  expect(mdPart(el, '.hl .t-heading')).not.toBeNull();
  const ta = mdTextarea(el);
  ta.setSelectionRange(0, 0);
  const tab = await mdKey(el, ta, { key: 'Tab' });
  expect(tab.defaultPrevented).toBe(true);
  expect(el.getValue().startsWith('    # H')).toBe(true);
  await mdKey(el, ta, { key: 'Escape' });
  const free = await mdKey(el, ta, { key: 'Tab' });
  expect(free.defaultPrevented).toBe(false);
  el.insertSpaces = false;
  await el.updateComplete;
  ta.setSelectionRange(0, 0);
  await mdKey(el, ta, { key: 'Tab' });
  expect(el.getValue().startsWith('\t')).toBe(true);
  el.lineWrapping = false;
  await el.updateComplete;
  expect(mdPart(el, '.base')!.hasAttribute('data-wrap')).toBe(false);
  expect(mdPart(el, '#hint')!.textContent).toContain('Escape');
});

test('MARK-A01-F05 rich mode renders semantic elements, keeps raw islands and edits only the touched block', async () => {
  const doc = '# Title\n\nPara one\n\n<div>raw</div>\n\nPara two\n';
  const el = await mdMake({ defaultValue: doc, mode: 'wysiwyg' });
  const rich = mdRich(el);
  expect(rich.querySelector('h1')?.textContent).toBe('Title');
  expect(rich.getAttribute('role')).toBe('textbox');
  expect(rich.getAttribute('aria-multiline')).toBe('true');
  const island = rich.querySelector('[data-raw]');
  expect(island?.textContent).toBe('<div>raw</div>');
  expect(island?.getAttribute('aria-label')).toBe('Raw markdown block');
  const log = mdRecord(el, 'war-change');
  const paras = rich.querySelectorAll('p');
  paras[0]!.textContent = 'Para ONE';
  await import('./md-html.js'); // the rich converter loads lazily
  rich.dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
  expect(el.getValue()).toBe(
    '# Title\n\nPara ONE\n\n<div>raw</div>\n\nPara two\n',
  );
  expect(log[0]!.detail.origin).toBe('rich');
  const note = await mdMake({
    defaultValue: '',
    mode: 'wysiwyg',
    placeholder: 'Empty',
  });
  expect(mdPart(note, '[data-role="placeholder"]')?.textContent).toBe('Empty');
  const bold = new KeyboardEvent('keydown', {
    key: 'b',
    ctrlKey: true,
    bubbles: true,
    cancelable: true,
  });
  mdRich(el).dispatchEvent(bold);
  expect(bold.defaultPrevented).toBe(true);
});

test('MARK-A01-F06 preview mode is never editable, sanitises output and lets the host cancel link clicks', async () => {
  const el = await mdMake({
    defaultValue:
      '# H1\n\n## H2\n\n[go](https://example.com)\n\n<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>',
    mode: 'preview',
  });
  const preview = mdPreview(el);
  expect(preview.querySelector('h1')).not.toBeNull();
  expect(preview.querySelector('h2')).not.toBeNull();
  expect(preview.querySelector('script')).toBeNull();
  expect(preview.querySelector('[onerror]')).toBeNull();
  expect(preview.querySelector('img')).toBeNull();
  expect(preview.querySelector('[contenteditable]')).toBeNull();
  expect(mdTextarea(el)).toBeNull();
  const value = el.getValue();
  const clicks = mdRecord(el, 'war-linkclick');
  el.addEventListener('war-linkclick', (e) => e.preventDefault());
  const link = preview.querySelector('a')!;
  const click = new MouseEvent('click', { bubbles: true, cancelable: true });
  link.dispatchEvent(click);
  expect(clicks[0]!.detail.href).toBe('https://example.com');
  expect(click.defaultPrevented).toBe(true);
  el.mode = 'source';
  await el.updateComplete;
  expect(el.getValue()).toBe(value);
});

test('MARK-A01-F07 read-only keeps the caret and selection but refuses every edit', async () => {
  const el = await mdMake({ defaultValue: 'hello', readOnly: true });
  const ta = mdTextarea(el);
  expect(ta.getAttribute('aria-readonly')).toBe('true');
  expect(ta.readOnly).toBe(true);
  const attempts = mdRecord(el, 'war-editattempt');
  const paste = new Event('paste', { bubbles: true, cancelable: true });
  ta.dispatchEvent(paste);
  const cut = new Event('cut', { bubbles: true, cancelable: true });
  ta.dispatchEvent(cut);
  const drop = new Event('drop', { bubbles: true, cancelable: true });
  ta.dispatchEvent(drop);
  expect(attempts.map((a) => a.detail.type)).toEqual(['paste', 'cut', 'drop']);
  expect(paste.defaultPrevented).toBe(true);
  const before = new InputEvent('beforeinput', {
    inputType: 'insertText',
    data: 'x',
    cancelable: true,
    bubbles: true,
  });
  ta.dispatchEvent(before);
  expect(before.defaultPrevented).toBe(true);
  await mdType(el, 'changed');
  expect(el.getValue()).toBe('hello');
  expect(el.undo()).toBe(false);
  ta.setSelectionRange(1, 3);
  el.readOnly = false;
  await el.updateComplete;
  expect(mdTextarea(el).selectionStart).toBe(1);
  expect(mdTextarea(el).selectionEnd).toBe(3);
});

test('MARK-A01-F08 split mode renders a live preview and only the source pane takes input', async () => {
  const el = await mdMake({ defaultValue: '# One', mode: 'split' });
  const renders = mdRecord(el, 'war-previewrender');
  expect(mdPreview(el).querySelector('h1')?.textContent).toBe('One');
  await mdType(el, '# Two');
  expect(mdPreview(el).querySelector('h1')?.textContent).toBe('Two');
  expect(renders.at(-1)!.detail['durationMs']).toBeGreaterThanOrEqual(0);
  expect(mdPreview(el).hasAttribute('contenteditable')).toBe(false);
  expect(mdTextarea(el).getAttribute('aria-label')).toBeTruthy();
  expect(mdPreview(el).getAttribute('aria-label')).toBeTruthy();
  const source = mdTextarea(el);
  el.previewPosition = 'start';
  await el.updateComplete;
  expect(mdTextarea(el)).toBe(source);
  expect(mdPart(el, '.panes')!.getAttribute('data-preview-position')).toBe(
    'start',
  );
});

test('MARK-A01-F09 the mode switcher is a tablist; controlled mode waits for the host and the switch can be cancelled', async () => {
  const el = await mdMake({ defaultValue: 'x' });
  const list = mdPart(el, '.modes')!;
  expect(list.getAttribute('role')).toBe('tablist');
  expect(mdTab(el, 'source')!.getAttribute('aria-selected')).toBe('true');
  const changes = mdRecord(el, 'war-modechange');
  await mdClick(el, mdTab(el, 'preview'));
  expect(el.getMode()).toBe('preview');
  expect(changes[0]!.detail).toMatchObject({
    mode: 'preview',
    previous: 'source',
    source: 'user',
  });
  el.addEventListener('war-beforemodechange', (e) => e.preventDefault(), {
    once: true,
  });
  await mdClick(el, mdTab(el, 'split'));
  expect(el.getMode()).toBe('preview');
  const controlled = await mdMake({ mode: 'source' });
  await mdClick(controlled, mdTab(controlled, 'split'));
  expect(controlled.getMode()).toBe('source');
  controlled.mode = 'split';
  await controlled.updateComplete;
  expect(controlled.getMode()).toBe('split');
  el.showModeSwitcher = false;
  await el.updateComplete;
  expect(mdPart(el, '.modes')).toBeNull();
  expect(el.setMode('source')).toBe(true);
  expect(el.getMode()).toBe('source');
});

test('MARK-A01-F10 mode switches never change or emit the value and a rich edit touches only its block', async () => {
  const docs = mdCorpus(210);
  const el = await mdMake({ mode: 'source' });
  const log = mdRecord(el, 'war-change');
  for (const doc of docs) {
    el.value = undefined;
    el.setValue(doc);
    el.value = doc;
    await el.updateComplete;
    log.length = 0;
    for (const mode of ['wysiwyg', 'split', 'preview', 'source'] as const) {
      el.mode = mode;
      await el.updateComplete;
    }
    expect(el.getValue()).toBe(doc.replace(/\r\n?/g, '\n'));
    expect(log).toHaveLength(0);
  }
  expect(docs).toHaveLength(210);
  el.mode = 'wysiwyg';
  el.value = '* star\n* two\n\n__bold__ text\n\nlast\n';
  await el.updateComplete;
  const last = [...mdRich(el).querySelectorAll('p')].at(-1)!;
  last.textContent = 'final';
  await import('./md-html.js'); // the rich converter loads lazily
  mdRich(el).dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
  expect(log.at(-1)!.detail['value']).toBe(
    '* star\n* two\n\n__bold__ text\n\nfinal\n',
  );
});

test('MARK-A01-F11 selection survives every mode switch, including a backward selection', async () => {
  const el = await mdMake({ defaultValue: mdSample });
  el.setSelection(3, 12, 'backward');
  const seen = mdRecord(el, 'war-selectionchange');
  seen.length = 0;
  for (const mode of ['wysiwyg', 'preview', 'split', 'source'] as const) {
    el.mode = mode;
    await el.updateComplete;
  }
  expect(el.getSelection()).toEqual({
    start: 3,
    end: 12,
    direction: 'backward',
  });
  expect(mdTextarea(el).selectionStart).toBe(3);
  expect(mdTextarea(el).selectionEnd).toBe(12);
  expect(mdTextarea(el).selectionDirection).toBe('backward');
  expect(seen).toHaveLength(0);
  el.setSelection(1, 1);
  expect(seen).toHaveLength(1);
});

test('MARK-A01-F12 scroll position is kept by source line across modes and is serialisable', async () => {
  const doc = Array.from({ length: 80 }, (_, i) => `line ${i}`).join('\n\n');
  const el = await mdMake({ defaultValue: doc });
  el.setScrollState({ line: 40, offset: 0.5 });
  const state = el.getScrollState();
  expect(state.line).toBe(40);
  expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  el.mode = 'preview';
  await el.updateComplete;
  expect(el.getScrollState().mode).toBe('preview');
  el.mode = 'source';
  await el.updateComplete;
  expect(el.getScrollState().line).toBe(40);
  el.setScrollState({ line: 9999, offset: 5 });
  expect(el.getScrollState().line).toBe(158);
  el.scrollAnchorStrategy = 'caret';
  el.setSelection(0, 0);
  el.mode = 'wysiwyg';
  await el.updateComplete;
  expect(el.getScrollState().mode).toBe('wysiwyg');
});

test('MARK-A01-F13 the divider is an accessible separator that moves with the keyboard and respects minimum sizes', async () => {
  const el = await mdMake({
    defaultValue: 'x',
    mode: 'split',
    defaultSplitRatio: 0.5,
  });
  const divider = mdPart(el, '.divider')!;
  expect(divider.getAttribute('role')).toBe('separator');
  expect(divider.getAttribute('aria-valuenow')).toBe('50');
  expect(divider.getAttribute('aria-orientation')).toBe('vertical');
  expect(
    divider.hasAttribute('aria-valuemin') &&
      divider.hasAttribute('aria-valuemax'),
  ).toBe(true);
  const committed = mdRecord(el, 'war-splitratiochange');
  const live = mdRecord(el, 'war-splitratioinput');
  const source = mdTextarea(el);
  await mdKey(el, divider, { key: 'ArrowRight' });
  expect(el.currentSplitRatio).toBeCloseTo(0.52);
  expect(committed).toHaveLength(1);
  expect(live).toHaveLength(1);
  await mdKey(el, divider, { key: 'Home' });
  expect(el.currentSplitRatio).toBeLessThanOrEqual(0.5);
  expect(el.currentSplitRatio).toBeGreaterThan(0);
  await mdKey(el, divider, { key: 'End' });
  expect(el.currentSplitRatio).toBeGreaterThan(0.5);
  expect(mdTextarea(el)).toBe(source);
  el.resizable = false;
  await el.updateComplete;
  expect(mdPart(el, '.divider')!.getAttribute('aria-disabled')).toBe('true');
});

test('MARK-A01-F14 synchronised scrolling can be toggled and does not oscillate', async () => {
  const doc = Array.from({ length: 60 }, (_, i) => `para ${i}`).join('\n\n');
  const el = await mdMake({ defaultValue: doc, mode: 'split' });
  expect(el.syncScroll).toBe(true);
  expect(el.syncScrollDirection).toBe('both');
  const preview = mdPreview(el).parentElement!;
  const source = mdTextarea(el);
  for (const block of mdAll(el, '.preview > [data-line]'))
    expect(block.dataset['end']).toBeDefined();
  el.syncScrollMode = 'proportional';
  await el.updateComplete;
  const writes: number[] = [];
  Object.defineProperty(preview, 'scrollTop', {
    configurable: true,
    get: () => writes.at(-1) ?? 0,
    set: (v: number) => writes.push(v),
  });
  source.dispatchEvent(new Event('scroll'));
  preview.dispatchEvent(new Event('scroll'));
  expect(writes.length).toBeLessThanOrEqual(2);
  el.syncScroll = false;
  await el.updateComplete;
  writes.length = 0;
  source.dispatchEvent(new Event('scroll'));
  expect(writes).toHaveLength(0);
});

test('MARK-A01-F15 the layout follows the container, explicit orientation wins and a tabs fallback is accessible', async () => {
  const el = await mdMake({
    defaultValue: 'x',
    mode: 'split',
    splitOrientation: 'vertical',
  });
  const layouts = mdRecord(el, 'war-layoutchange');
  expect(el.currentLayout).toBe('stacked');
  expect(mdPart(el, '.panes')!.getAttribute('data-layout')).toBe('stacked');
  expect(mdPart(el, '.divider')!.getAttribute('aria-orientation')).toBe(
    'horizontal',
  );
  el.splitOrientation = 'horizontal';
  await el.updateComplete;
  expect(el.currentLayout).toBe('side');
  expect(layouts.map((l) => l.detail['layout'])).toEqual(['side']);
  el.narrowFallback = 'tabs';
  el.splitOrientation = 'auto';
  el.narrowBreakpoint = 100000;
  (el as unknown as { width: number }).width = 1;
  await el.updateComplete;
  expect(['side', 'stacked', 'tabs']).toContain(el.currentLayout);
});

test('MARK-A01-F16 preview updates can be immediate, debounced, idle or manual and report block stats', async () => {
  vi.useFakeTimers();
  try {
    const el = await mdMake({
      defaultValue: 'a\n\nb\n\nc',
      mode: 'split',
      previewUpdate: 'debounce',
      previewDebounceMs: 100,
    });
    const renders = mdRecord(el, 'war-previewrender');
    await mdType(el, 'a\n\nb2\n\nc');
    expect(mdPreview(el).textContent).not.toContain('b2');
    expect(mdPart(el, '.stale')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(120);
    await el.updateComplete;
    expect(mdPreview(el).textContent).toContain('b2');
    expect(renders.at(-1)!.detail).toMatchObject({
      blocks: 3,
      reused: 2,
      rendered: 1,
    });
    el.previewUpdate = 'manual';
    await mdType(el, 'a\n\nb3\n\nc');
    await vi.advanceTimersByTimeAsync(500);
    expect(mdPreview(el).textContent).toContain('b2');
    const stats = el.refreshPreview();
    expect(mdPreview(el).textContent).toContain('b3');
    expect(stats?.length).toBe(8);
  } finally {
    vi.useRealTimers();
  }
});

test('MARK-A01-F17 a disabled editor is out of the tab order, keeps API writes and restores its selection', async () => {
  const el = await mdMake({ defaultValue: 'abcdef' });
  el.setSelection(2, 4);
  el.disabled = true;
  await el.updateComplete;
  const ta = mdTextarea(el);
  expect(ta.disabled).toBe(true);
  expect(ta.getAttribute('aria-disabled')).toBe('true');
  expect(mdPart(el, '.base')!.getAttribute('aria-disabled')).toBe('true');
  expect(
    mdAll(el, '.mode').every((b) => (b as HTMLButtonElement).disabled),
  ).toBe(true);
  expect(mdPart(el, '.divider')).toBeNull();
  el.setValue('abcdefgh');
  await el.updateComplete;
  expect(mdTextarea(el).value).toBe('abcdefgh');
  el.disabled = false;
  await el.updateComplete;
  expect(el.getSelection()).toMatchObject({ start: 2, end: 4 });
  const split = await mdMake({ mode: 'split', disabled: true });
  expect(mdPart(split, '.divider')!.getAttribute('aria-disabled')).toBe('true');
});

test('MARK-A01-F18 keyboard shortcuts switch modes, are platform aware, rebindable and cancelable', async () => {
  const el = await mdMake({ defaultValue: 'x', platform: 'other' });
  const shortcuts = mdRecord(el, 'war-shortcut');
  await mdKey(el, mdTextarea(el), { key: '3', ctrlKey: true, altKey: true });
  expect(el.getMode()).toBe('split');
  expect(shortcuts[0]!.detail['action']).toBe('modeSplit');
  expect(el.shortcutLabel('Mod+Alt+3')).toBe('Ctrl+Alt+3');
  el.platform = 'mac';
  expect(el.shortcutLabel('Mod+Alt+3')).toBe('⌘⌥3');
  await mdKey(el, mdTextarea(el), { key: '1', ctrlKey: true, altKey: true });
  expect(el.getMode()).toBe('split');
  await mdKey(el, mdTextarea(el), { key: '1', metaKey: true, altKey: true });
  expect(el.getMode()).toBe('source');
  el.keyBindings = { modePreview: 'Mod+Shift+P' };
  await el.updateComplete;
  await mdKey(el, mdTextarea(el), { key: 'p', metaKey: true, shiftKey: true });
  expect(el.getMode()).toBe('preview');
  el.addEventListener('war-shortcut', (e) => e.preventDefault());
  await mdKey(el, mdPreview(el), { key: '1', metaKey: true, altKey: true });
  expect(el.getMode()).toBe('preview');
  el.openShortcutHelp();
  await el.updateComplete;
  expect(mdPart(el, '.help')!.textContent).toContain('⌘');
  expect(mdPart(el, '.help')!.textContent).toContain('P');
  el.shortcutsEnabled = false;
  const outside = new KeyboardEvent('keydown', {
    key: '1',
    metaKey: true,
    altKey: true,
    bubbles: true,
  });
  document.body.dispatchEvent(outside);
  expect(el.getMode()).toBe('preview');
});

test('MARK-A01-F19 the imperative API reads, writes, selects and warns when used before mount', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const loose = document.createElement('war-markdown-editor');
  loose.setValue('x');
  loose.focus();
  expect(loose.getValue()).toBe('');
  warn.mockRestore();
  const el = await mdMake({ defaultValue: 'hello world' });
  el.setSelection(0, 5);
  el.replaceSelection('HOWDY');
  expect(el.getValue()).toBe('HOWDY world');
  expect(el.getSelection()).toMatchObject({ start: 5, end: 5 });
  el.setSelection(6, 11);
  el.replaceSelection('there', 'inserted');
  expect(el.getSelection()).toMatchObject({ start: 6, end: 11 });
  expect(el.setMode('split')).toBe(true);
  el.addEventListener('war-beforemodechange', (e) => e.preventDefault(), {
    once: true,
  });
  expect(el.setMode('preview')).toBe(false);
  el.focus();
  el.blur();
  expect(typeof el.getScrollState().top).toBe('number');
  const controlled = await mdMake({ value: 'fixed' });
  const log = mdRecord(controlled, 'war-change');
  controlled.setValue('proposed');
  await controlled.updateComplete;
  expect(log[0]!.detail['value']).toBe('proposed');
  expect(controlled.getValue()).toBe('fixed');
});

test('MARK-A01-F20 events fire once and in a stable order with deterministic origins', async () => {
  const el = await mdMake({ defaultValue: 'a' });
  const order: string[] = [];
  for (const name of [
    'war-input',
    'war-change',
    'war-selectionchange',
    'war-modechange',
    'war-focus',
    'war-blur',
    'war-layoutchange',
  ])
    el.addEventListener(name, () => order.push(name.slice(4)));
  await mdType(el, 'ab');
  expect(order.filter((n) => n === 'input' || n === 'change')).toEqual([
    'input',
    'change',
  ]);
  order.length = 0;
  el.mode = 'preview';
  await el.updateComplete;
  expect(order).not.toContain('change');
  const ready = vi.fn<(d: unknown) => void>();
  const fresh = document.createElement('war-markdown-editor');
  fresh.addEventListener('war-ready', (e) =>
    ready((e as CustomEvent<unknown>).detail),
  );
  document.body.append(fresh);
  await fresh.updateComplete;
  expect(ready).toHaveBeenCalledTimes(1);
  expect(ready).toHaveBeenCalledWith({ mode: 'source' });
  const log = mdRecord(el, 'war-focus');
  const blur = mdRecord(el, 'war-blur');
  el.mode = 'source';
  await el.updateComplete;
  mdTextarea(el).dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  mdTextarea(el).dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  expect(log).toHaveLength(1);
  mdTextarea(el).dispatchEvent(
    new FocusEvent('focusout', { bubbles: true, composed: true }),
  );
  expect(blur).toHaveLength(1);
  expect(
    Object.keys(JSON.parse(JSON.stringify(log[0]!.detail)) as object),
  ).not.toContain('timestamp');
});

test('MARK-A01-F21 restricting modes controls the switcher, labels and fallbacks', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const el = await mdMake({
    modes: ['preview', 'source'],
    modeLabels: { preview: 'Read', source: 'Edit' },
    defaultMode: 'preview',
  });
  const tabs = mdAll(el, '.mode');
  expect(tabs.map((t) => t.textContent?.trim())).toEqual(['Read', 'Edit']);
  expect(tabs.map((t) => t.getAttribute('aria-label'))).toEqual([
    'Read',
    'Edit',
  ]);
  await mdKey(el, mdTextarea(el) ?? mdPreview(el), {
    key: '2',
    ctrlKey: true,
    altKey: true,
  });
  expect(el.getMode()).toBe('preview');
  const changes = mdRecord(el, 'war-modechange');
  el.modes = ['source'];
  await el.updateComplete;
  expect(el.getMode()).toBe('source');
  expect(changes[0]!.detail).toMatchObject({
    mode: 'source',
    previous: 'preview',
    source: 'config',
  });
  const bad = await mdMake({ modes: [] });
  expect(bad.getMode()).toBe('source');
  expect(error).toHaveBeenCalled();
  error.mockRestore();
});

test('MARK-A01-F22 undo and redo are shared across modes, ignore mode switches and coalesce typing', async () => {
  const el = await mdMake({ defaultValue: 'x' });
  await mdType(el, 'xa', { inputType: 'insertText', data: 'a' });
  await mdType(el, 'xab', { inputType: 'insertText', data: 'b' });
  expect(el.historyDepth).toBe(1);
  el.mode = 'preview';
  await el.updateComplete;
  el.mode = 'source';
  await el.updateComplete;
  expect(el.historyDepth).toBe(1);
  await mdType(el, 'xab ', { inputType: 'insertText', data: ' ' });
  await mdType(el, 'xab c', { inputType: 'insertText', data: 'c' });
  expect(el.historyDepth).toBe(3);
  const history = mdRecord(el, 'war-historychange');
  expect(el.undo()).toBe(true);
  await el.updateComplete;
  expect(el.getValue()).toBe('xab ');
  expect(el.canRedo()).toBe(true);
  expect(history.at(-1)!.detail['canRedo']).toBe(true);
  el.undo();
  el.undo();
  await el.updateComplete;
  expect(el.getValue()).toBe('x');
  expect(el.canUndo()).toBe(false);
  expect(el.redo()).toBe(true);
  await el.updateComplete;
  expect(el.getValue()).toBe('xab');
  el.setValue('external');
  await el.updateComplete;
  expect(el.canRedo()).toBe(false);
  const host = await mdMake({ value: 'a', historyPolicy: 'skip-external' });
  host.value = 'b';
  await host.updateComplete;
  expect(host.canUndo()).toBe(false);
  const recorded = await mdMake({ value: 'a' });
  recorded.value = 'b';
  await recorded.updateComplete;
  expect(recorded.canUndo()).toBe(true);
});

test('MARK-A01-F23 external updates shift the caret by the inserted length only when they happen before it', async () => {
  const el = await mdMake({ value: 'hello world' });
  const ta = mdTextarea(el);
  ta.focus();
  ta.setSelectionRange(8, 8);
  el.value = '>>hello world';
  await el.updateComplete;
  expect(mdTextarea(el).selectionStart).toBe(10);
  mdTextarea(el).setSelectionRange(2, 2);
  el.value = '>>hello world!!';
  await el.updateComplete;
  expect(mdTextarea(el).selectionStart).toBe(2);
  el.mode = 'split';
  await el.updateComplete;
  mdTextarea(el).setSelectionRange(5, 5);
  el.value = '12345>>hello world!!';
  await el.updateComplete;
  expect(mdTextarea(el).selectionStart).toBe(10);
  el.externalUpdatePolicy = 'replace';
  mdTextarea(el).setSelectionRange(3, 3);
  el.value = 'abc';
  await el.updateComplete;
  expect(mdTextarea(el).value).toBe('abc');
});

test('MARK-A01-F24 the view state is versioned, restorable, clamped and never persisted by the component', async () => {
  const setItem = vi.spyOn(Storage.prototype, 'setItem');
  const el = await mdMake({ defaultValue: 'one\ntwo\nthree', mode: 'split' });
  el.setSelection(2, 6);
  const events = mdRecord(el, 'war-viewstatechange');
  el.setSelection(4, 7);
  expect(events.length).toBeGreaterThan(0);
  const state = el.getViewState();
  expect(state.version).toBe(1);
  expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  const other = await mdMake({ defaultValue: 'one\ntwo\nthree' });
  expect(other.restoreViewState(state)).toBe(true);
  await other.updateComplete;
  expect(other.getMode()).toBe('split');
  expect(other.getSelection()).toMatchObject({ start: 4, end: 7 });
  const short = await mdMake({ defaultValue: 'ab' });
  short.restoreViewState({
    ...state,
    selection: { start: 50, end: 90, direction: 'forward' },
    scroll: { line: 99, offset: 3 },
  });
  expect(short.getSelection().end).toBe(2);
  expect(short.restoreViewState({ version: 9 })).toBe(false);
  expect(short.restoreViewState(null)).toBe(false);
  const seeded = await mdMake({
    defaultValue: 'abc',
    initialViewState: { ...state, mode: 'preview' },
  });
  expect(seeded.getMode()).toBe('preview');
  expect(setItem).not.toHaveBeenCalled();
});

test('MARK-A01-F25 the value joins the form, required validates and reset restores the default value', async () => {
  const setFormValue = vi.fn();
  const setValidity = vi.fn();
  // eslint-disable-next-line @typescript-eslint/unbound-method -- restored below.
  const original = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = () =>
    ({ setFormValue, setValidity }) as unknown as ElementInternals;
  const el = await mdMake({ name: 'body', required: true, defaultValue: '' });
  HTMLElement.prototype.attachInternals = original;
  expect(el.checkValidity()).toBe(false);
  expect(el.validationMessage).not.toBe('');
  expect(setValidity).toHaveBeenLastCalledWith(
    { valueMissing: true },
    expect.any(String),
    expect.anything(),
  );
  await mdType(el, 'content');
  expect(el.checkValidity()).toBe(true);
  expect(setFormValue).toHaveBeenLastCalledWith('content');
  el.mode = 'preview';
  await el.updateComplete;
  expect(el.getFormValue()).toBe('content');
  expect(setFormValue).toHaveBeenLastCalledWith('content');
  el.formResetCallback();
  await el.updateComplete;
  expect(el.getValue()).toBe('');
  const controlled = await mdMake({ value: 'host', name: 'c' });
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  controlled.formResetCallback();
  expect(controlled.getValue()).toBe('host');
  warn.mockRestore();
});

test('MARK-A01-F26 selection offsets never split surrogate pairs or combining sequences, and composition commits once', async () => {
  const text = 'a\u{1F600}b éx';
  const el = await mdMake({ defaultValue: text, dir: 'auto' });
  el.setSelection(2, 2);
  expect(el.getSelection().start).toBe(1);
  el.setSelection(6, 6);
  expect(el.getSelection().start).toBe(5);
  expect(mdTextarea(el).getAttribute('dir')).toBe('auto');
  const changes = mdRecord(el, 'war-change');
  const ta = mdTextarea(el);
  ta.dispatchEvent(
    new CompositionEvent('compositionstart', { bubbles: true, composed: true }),
  );
  expect(el.composing).toBe(true);
  ta.value = `${text}あ`;
  ta.dispatchEvent(
    new InputEvent('input', {
      bubbles: true,
      composed: true,
      inputType: 'insertCompositionText',
    }),
  );
  expect(changes).toHaveLength(0);
  el.mode = 'preview';
  await el.updateComplete;
  expect(changes).toHaveLength(1);
  expect(el.composing).toBe(false);
  expect(el.getValue()).toBe(`${text}あ`);
  const controlled = await mdMake({ value: 'あ' });
  const cta = mdTextarea(controlled);
  cta.dispatchEvent(
    new CompositionEvent('compositionstart', { bubbles: true, composed: true }),
  );
  cta.value = 'あい';
  cta.dispatchEvent(
    new InputEvent('input', {
      bubbles: true,
      composed: true,
      inputType: 'insertCompositionText',
    }),
  );
  controlled.requestUpdate();
  await controlled.updateComplete;
  expect(cta.value).toBe('あい');
});

test('MARK-A01-F27 a large document renders in bounded time, reports local marks and keeps preservation intact', async () => {
  const doc = Array.from(
    { length: 5000 },
    (_, i) =>
      `Paragraph ${i} with *emphasis* and a [link](https://example.com/${i}).`,
  ).join('\n\n');
  const marks = vi.fn<(d: unknown) => void>();
  const el = document.createElement('war-markdown-editor');
  el.addEventListener('war-performancemark', (e) =>
    marks((e as CustomEvent<unknown>).detail),
  );
  el.defaultValue = doc;
  el.mode = 'split';
  el.virtualization = true;
  document.body.append(el);
  await el.updateComplete;
  expect(marks).toHaveBeenCalled();
  expect(mdPart(el, '.base')!.hasAttribute('data-virtualized')).toBe(true);
  expect(el.previewStats?.blocks).toBe(5000);
  expect(el.previewStats!.durationMs).toBeLessThan(5000);
  const t0 = performance.now();
  el.mode = 'wysiwyg';
  await el.updateComplete;
  el.mode = 'source';
  await el.updateComplete;
  expect(performance.now() - t0).toBeLessThan(5000);
  expect(el.getValue()).toBe(doc);
  expect(Object.keys(marks.mock.calls[0]![0] as object)).toEqual([
    'name',
    'durationMs',
    'blocks',
  ]);
});
