import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  RichTextCore,
  RichTextLoadError,
  diffStep,
  rebaseSteps,
} from './rte-core.js';
import {
  docEquals,
  docHash,
  normalizeDoc,
  textContent,
  tokensOf,
} from './rte-doc.js';
import {
  createSchema,
  richTextSchema,
  type RichTextNode,
} from './rte-schema.js';
import { RichTextStep, RichTextMapping } from './rte-state.js';
import {
  fromHTML,
  fromJSON,
  fromMarkdown,
  migrateDocument,
  toHTML,
  toJSONString,
  toMarkdown,
} from './rte-serialize.js';
import {
  compose,
  doc,
  heading,
  input,
  make,
  para,
  surface,
  texts,
  two,
  type as typeText,
} from './rte-test-kit.js';

beforeEach(() => vi.useRealTimers());
afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  vi.useRealTimers();
});
const bold = [{ type: 'bold' }];

test('RICH-A01-F01 uncontrolled mount reads defaultValue once and cleans up on destroy', async () => {
  const add = vi.spyOn(document, 'addEventListener');
  const remove = vi.spyOn(document, 'removeEventListener');
  let ready = 0;
  const el = await make({
    defaultValue: two,
    placeholder: 'Write...',
    onReady: () => ready++,
  });
  expect(texts(el)).toEqual(['Hello world', 'Second line']);
  expect(ready).toBe(1);
  el.defaultValue = doc(para('changed'));
  await el.updateComplete;
  expect(texts(el)[0]).toBe('Hello world');
  el.core.setTextSelection(1);
  el.insertText('>');
  expect(textContent(el.getValue())).toContain('>Hello world');
  expect(surface(el).classList.contains('empty')).toBe(false);
  expect(surface(el).getAttribute('role')).toBe('textbox');
  expect(surface(el).getAttribute('aria-multiline')).toBe('true');
  expect(surface(el).getAttribute('aria-placeholder')).toBe('Write...');
  el.destroy();
  expect(surface(el).childNodes).toHaveLength(0);
  expect(el.isDestroyed).toBe(true);
  expect(add.mock.calls.filter((c) => c[0] === 'selectionchange').length).toBe(
    remove.mock.calls.filter((c) => c[0] === 'selectionchange').length,
  );
  const empty = await make({ defaultValue: '', placeholder: 'Type' });
  expect(empty.getValue().content).toEqual([
    { type: 'paragraph', content: [] },
  ]);
  expect(surface(empty).classList.contains('empty')).toBe(true);
  const none = await make({});
  expect(none.getValue().content).toHaveLength(1);
});

test('RICH-A01-F02 controlled mode emits one change per edit and reconciles external values', async () => {
  const seen: { v: RichTextNode; origin: string }[] = [];
  const el = await make({ value: two });
  el.onValueChange = (v, meta) => {
    seen.push({ v, origin: meta.origin });
    el.value = v;
  };
  el.core.setTextSelection(1);
  el.core.insertText('A');
  expect(seen).toHaveLength(1);
  expect(seen[0]!.origin).toBe('user');
  expect(texts(el)[0]).toBe('AHello world');
  const depth = el.core.history.depth;
  const sel = el.getSelection();
  await el.updateComplete;
  el.value = structuredClone(el.getValue());
  await el.updateComplete;
  expect(el.core.history.depth).toBe(depth);
  expect(el.getSelection()).toEqual(sel);
  expect(seen).toHaveLength(1);
  el.value = doc(para('Tpl'));
  await el.updateComplete;
  expect(texts(el)).toEqual(['Tpl']);
  expect(seen).toHaveLength(1);
  expect(el.core.state.selection.type).toBe('text');
  expect(el.core.history.depth).toBe(0);
  el.onValueChange = (v, meta) => seen.push({ v, origin: meta.origin });
  el.core.insertText('Z');
  expect(texts(el)).toEqual(['Tpl']);
  el.core.setTextSelection(1);
  el.core.insertText('Q');
  expect(texts(el)).toEqual(['Tpl']);
  expect(seen.at(-1)!.origin).toBe('user');
  el.insertText('api');
  expect(seen.at(-1)!.origin).toBe('api');
});

test('RICH-A01-F03 schemas validate content expressions, groups and excludes', () => {
  expect(() => createSchema({ nodes: { doc: { content: 'ghost+' } } })).toThrow(
    /unknown type "ghost"/,
  );
  expect(() =>
    createSchema({ nodes: { paragraph: {} }, topNode: 'doc' }),
  ).toThrow(/missing the top node/);
  expect(() =>
    createSchema({
      nodes: { doc: { content: 'a' }, a: {} },
      marks: { x: { excludes: 'nope' } },
    }),
  ).toThrow(/unknown mark/);
  const s = createSchema({
    nodes: {
      doc: { content: 'head (a | b)+ tail? c{2,3}' },
      head: { content: 'text*' },
      a: { group: 'x' },
      b: { group: 'x' },
      tail: {},
      c: {},
    },
  });
  const ok = {
    type: 'doc',
    content: [
      { type: 'head' },
      { type: 'a' },
      { type: 'b' },
      { type: 'c' },
      { type: 'c' },
    ],
  };
  expect(s.validate(ok)).toEqual([]);
  expect(
    s.validate({
      type: 'doc',
      content: [{ type: 'head' }, { type: 'a' }, { type: 'c' }],
    }).length,
  ).toBeGreaterThan(0);
  const g = createSchema({
    nodes: { doc: { content: 'x*' }, a: { group: 'x' }, b: { group: 'x' } },
  });
  expect(
    g.validate({ type: 'doc', content: [{ type: 'a' }, { type: 'b' }] }),
  ).toEqual([]);
  const m = createSchema({
    nodes: { doc: { content: 'p+' }, p: { content: 'text*' } },
    marks: { sup: { excludes: 'sub' }, sub: { excludes: 'sup' } },
  });
  expect(m.marks['sup']!.excludes).toEqual(['sub']);
  const minimal = new RichTextCore({
    schema: createSchema({
      nodes: {
        doc: { content: 'paragraph+' },
        paragraph: { content: 'inline*' },
      },
      marks: { bold: {} },
    }),
    value: 'hi',
  });
  expect(minimal.canExecute('wrapIn', 'blockquote')).toBe(false);
  expect(minimal.canExecute('setBlockType', 'heading')).toBe(false);
  expect(minimal.canExecute('toggleMark', 'bold')).toBe(true);
  expect(richTextSchema.validate(doc(para('x')))).toEqual([]);
});

test('RICH-A01-F04 normalization repairs deterministically, reports each repair and is idempotent', () => {
  const bad: RichTextNode = {
    type: 'doc',
    content: [
      { type: 'mystery', content: [{ type: 'text', text: 'kept' }] },
      { type: 'text', text: 'loose', marks: [{ type: 'neon' }] },
      { type: 'bullet_list', content: [] },
    ],
  };
  const a = normalizeDoc(richTextSchema, bad);
  const b = normalizeDoc(richTextSchema, bad);
  expect(a.doc).toEqual(b.doc);
  expect(richTextSchema.validate(a.doc)).toEqual([]);
  expect(textContent(a.doc)).toContain('kept');
  expect(textContent(a.doc)).toContain('loose');
  expect(a.report.entries.length).toBeGreaterThanOrEqual(3);
  for (const e of a.report.entries)
    expect(e).toEqual(
      expect.objectContaining({
        path: expect.any(String) as string,
        rule: expect.any(String) as string,
        action: expect.any(String) as string,
      }),
    );
  const again = normalizeDoc(richTextSchema, a.doc);
  expect(again.report.changed).toBe(false);
  expect(again.doc).toEqual(a.doc);
  expect(() => new RichTextCore({ value: bad, strictMode: true })).toThrow(
    RichTextLoadError,
  );
});

test('RICH-A01-F04 strict mode keeps the previous document when loading invalid input', async () => {
  const el = await make({ defaultValue: two, strictMode: true });
  const before = el.getValue();
  const r = el.loadValue({ type: 'doc', content: [{ type: 'mystery' }] });
  expect(r.ok).toBe(false);
  expect(r.error).toMatch(/Invalid document/);
  expect(el.getValue()).toBe(before);
  el.strictMode = false;
  const ok = el.loadValue({
    type: 'doc',
    content: [{ type: 'mystery', content: [{ type: 'text', text: 'x' }] }],
  });
  expect(ok.ok).toBe(true);
  expect(ok.report.entries.length).toBeGreaterThan(0);
  expect(el.text).toContain('x');
});

test('RICH-A01-F05 transactions are immutable, atomic and replayable', async () => {
  const el = await make({ defaultValue: two });
  const events: number[] = [];
  el.onTransaction = ({ transaction }) => events.push(transaction.steps.length);
  const initial = el.getValue();
  const stateBefore = el.state;
  el.core.setTextSelection(1);
  const recorded: RichTextStep[] = [];
  el.core.on(
    'transaction',
    (p: { transaction: { steps: RichTextStep[]; docChanged: boolean } }) => {
      if (p.transaction.docChanged) recorded.push(...p.transaction.steps);
    },
  );
  el.core.insertText('ab');
  el.core.insertText('c');
  el.core.run('deleteBackward');
  expect(stateBefore.doc).toBe(initial);
  expect(el.state).not.toBe(stateBefore);
  let replay = initial;
  for (const s of recorded) {
    const r = s.apply(replay);
    if ('error' in r) throw new Error(r.error);
    replay = r.doc;
  }
  expect(docEquals(replay, el.getValue())).toBe(true);
  expect(docHash(replay)).toBe(el.hash);
  const bad = el.state.tr;
  bad.insertText(1, 1, 'ok');
  bad.replace(500, 600, []);
  expect(bad.failed).toMatch(/outside the document/);
  const hashBefore = el.hash;
  expect(el.dispatch(bad)).toBe(false);
  expect(el.hash).toBe(hashBefore);
  expect(events.length).toBeGreaterThanOrEqual(3);
});

test('RICH-A01-F06 selection model reports text, node and all selections with ordered bounds', async () => {
  const el = await make({
    defaultValue: doc({
      type: 'paragraph',
      content: [
        { type: 'text', text: 'ab' },
        { type: 'image', attrs: { src: 'https://x.test/a.png' } },
      ],
    }),
  });
  const log: string[] = [];
  el.onSelectionChange = ({ selection }) => log.push(selection.type);
  el.setSelection(3, 1);
  const s = el.getSelection();
  expect(s.type).toBe('text');
  expect(s.anchor).toBeGreaterThan(s.head!);
  expect(el.selectionRange.from).toBeLessThanOrEqual(el.selectionRange.to);
  expect(el.selectionRange).toEqual({ from: 1, to: 3 });
  const imagePos = tokensOf(el.getValue()).findIndex((t) => t.k === 'l');
  expect(el.selectNode(imagePos)).toBe(true);
  expect(el.getSelection().type).toBe('node');
  expect(el.selectionRange).toEqual({ from: imagePos, to: imagePos + 1 });
  el.selectAll();
  expect(el.getSelection().type).toBe('all');
  expect(log).toEqual(['text', 'node', 'all']);
  el.setSelection(1);
  el.core.run('deleteSelection');
  el.setSelection(1, 3);
  el.core.run('deleteSelection');
  const r = el.selectionRange;
  expect(r.from).toBeGreaterThanOrEqual(0);
  expect(r.to).toBeLessThanOrEqual(tokensOf(el.getValue()).length);
});

test('RICH-A01-F07 programmatic selection clamps, focuses, and bookmarks survive edits', async () => {
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const el = await make({ defaultValue: two });
  const origins: string[] = [];
  el.onSelectionChange = ({ origin }) => origins.push(origin);
  el.setSelection(9999);
  expect(el.selectionRange.from).toBeLessThanOrEqual(
    tokensOf(el.getValue()).length,
  );
  expect(warn).toHaveBeenCalled();
  expect(origins.at(-1)).toBe('api');
  el.focusAt('end');
  const end = tokensOf(el.getValue()).length - 1;
  expect(el.selectionRange).toEqual({ from: end, to: end });
  el.focusAt('start');
  expect(el.selectionRange.from).toBe(1);
  el.setSelection(0);
  expect(el.core.state.selection.anchor).toBe(1);
  el.setSelection(8, 8);
  const bookmark = el.getBookmark();
  el.setSelection(1);
  el.insertText('XYZ');
  el.setSelection(1);
  el.restoreBookmark(bookmark);
  expect(el.selectionRange.from).toBe(11);
  el.scrollToSelection();
});

test('RICH-A01-F08 stored marks, mark states and exclusion', async () => {
  const el = await make({ defaultValue: doc(para('plain '), para('x')) });
  el.setSelection(7);
  el.toggleMark('bold');
  expect(el.storedMarks).toEqual([{ type: 'bold' }]);
  el.core.insertText('B');
  expect(el.getValue().content![0]!.content!.at(-1)).toEqual({
    type: 'text',
    text: 'B',
    marks: bold,
  });
  el.setSelection(3);
  expect(el.storedMarks).toBeNull();
  el.setSelection(1, 5);
  expect(el.isMarkActive('bold')).toBe('none');
  el.setSelection(1, 8);
  expect(el.isMarkActive('bold')).toBe('some');
  const depth = el.core.history.depth;
  el.toggleMark('bold');
  expect(el.isMarkActive('bold')).toBe('all');
  expect(el.core.history.depth).toBe(depth + 1);
  el.undo();
  expect(el.isMarkActive('bold')).toBe('some');
  const s = createSchema({
    nodes: { doc: { content: 'p+' }, p: { content: 'text*' } },
    marks: {
      sup: { excludes: 'sub' },
      sub: { excludes: 'sup' },
      link: { inclusive: false, attrs: { href: { default: '' } } },
    },
  });
  const c = new RichTextCore({
    schema: s,
    value: {
      type: 'doc',
      content: [{ type: 'p', content: [{ type: 'text', text: 'ab' }] }],
    },
  });
  c.setTextSelection(1, 3);
  c.run('toggleMark', 'sup');
  c.run('toggleMark', 'sub');
  expect(c.getValue().content![0]!.content![0]!.marks).toEqual([
    { type: 'sub' },
  ]);
  c.run('toggleMark', 'link', { href: 'u' });
  c.setTextSelection(3);
  c.insertText('c');
  expect(c.getValue().content![0]!.content!.at(-1)!.marks).toEqual([
    { type: 'sub' },
  ]);
});

test('RICH-A01-F09 block commands respect the schema and keep the selected text', async () => {
  const el = await make({ defaultValue: doc(para('one'), para('two')) });
  el.setSelection(2);
  expect(el.canExecute('setBlockType', 'heading', { level: 2 })).toBe(true);
  el.core.run('setBlockType', 'heading', { level: 2 });
  expect(el.getValue().content![0]).toMatchObject({
    type: 'heading',
    attrs: { level: 2 },
  });
  expect(textContent(el.getValue())).toBe('one\ntwo');
  expect(el.selectionRange.from).toBe(2);
  el.setSelection(1, 8);
  el.core.run('wrapIn', 'blockquote');
  expect(el.getValue().content).toHaveLength(1);
  expect(el.getValue().content![0]!.type).toBe('blockquote');
  expect(richTextSchema.validate(el.getValue())).toEqual([]);
  el.setSelection(2);
  el.core.run('lift');
  expect(el.getValue().content![0]!.type).toBe('heading');
  const l = await make({ defaultValue: doc(para('a'), para('b')) });
  l.setSelection(1, 5);
  l.core.run('wrapIn', 'bullet_list');
  expect(l.getValue().content![0]!.type).toBe('bullet_list');
  expect(richTextSchema.validate(l.getValue())).toEqual([]);
  const h = await make({
    defaultValue: doc({
      type: 'heading',
      attrs: { level: 1 },
      content: [{ type: 'text', text: 'Title' }],
    }),
  });
  h.setSelection(6);
  h.core.run('splitBlock');
  expect(h.getValue().content!.map((b) => b.type)).toEqual([
    'heading',
    'paragraph',
  ]);
  h.core.run('deleteBackward');
  expect(h.getValue().content!.map((b) => b.type)).toEqual(['heading']);
  const j = await make({ defaultValue: doc(para('ab'), para('cd')) });
  j.setSelection(5);
  expect(j.canExecute('joinBackward')).toBe(true);
  j.core.run('joinBackward');
  expect(texts(j)).toEqual(['abcd']);
  j.setSelection(3);
  j.core.run('splitBlock');
  expect(texts(j)).toEqual(['ab', 'cd']);
  j.setSelection(3);
  j.core.run('joinForward');
  expect(texts(j)).toEqual(['abcd']);
});

test('RICH-A01-F10 history groups typing, honours depth and rebases excluded transactions', () => {
  vi.useFakeTimers();
  vi.setSystemTime(1000);
  const c = new RichTextCore({ value: 'a', groupDelay: 500, historyDepth: 3 });
  c.setTextSelection(2);
  c.insertText('b');
  vi.setSystemTime(1100);
  c.insertText('c');
  expect(c.history.depth).toBe(1);
  vi.setSystemTime(2000);
  c.insertText('d');
  expect(c.history.depth).toBe(2);
  const sel = c.state.selection;
  expect(c.undo()).toBe(true);
  expect(textContent(c.getValue())).toBe('abc');
  expect(c.state.selection).toEqual({ type: 'text', anchor: 4, head: 4 });
  expect(c.redo()).toBe(true);
  expect(textContent(c.getValue())).toBe('abcd');
  expect(c.state.selection).toEqual(sel);
  c.undo();
  expect(c.canRedo()).toBe(true);
  c.insertText('Z');
  expect(c.canRedo()).toBe(false);
  for (let i = 0; i < 6; i++) {
    vi.setSystemTime(5000 + i * 1000);
    c.insertText(String(i));
  }
  expect(c.history.depth).toBe(3);
  const keep = new RichTextCore({ value: doc(para('start'), para('end')) });
  keep.setTextSelection(6);
  keep.insertText('!');
  const tr = keep.state.tr.insertText(1, 1, '>>');
  tr.setMeta('addToHistory', false);
  keep.dispatch(tr, 'api');
  keep.undo();
  expect(textContent(keep.getValue())).toBe('>>start\nend');
  keep.closeHistoryGroup();
  keep.setValue(doc(para('new')));
  expect(keep.canUndo()).toBe(false);
});

test('RICH-A01-F11 read-only and disabled states block user input but keep document and history', async () => {
  const el = await make({ defaultValue: two });
  const reasons: string[] = [];
  el.onTransactionRejected = (r) => reasons.push(r.reason);
  el.setSelection(1);
  el.core.insertText('a');
  el.readOnly = true;
  await el.updateComplete;
  const before = el.hash;
  const ev = input(el, 'insertText', 'x');
  expect(ev.defaultPrevented).toBe(true);
  expect(el.hash).toBe(before);
  expect(el.core.insertText('y', 'user')).toBe(false);
  expect(reasons).toContain('readonly');
  expect(surface(el).getAttribute('contenteditable')).toBe('false');
  expect(surface(el).tabIndex).toBe(0);
  expect(el.core.insertText('z', 'api')).toBe(false);
  el.allowApiChangesWhenReadOnly = true;
  await el.updateComplete;
  expect(el.core.insertText('z', 'api')).toBe(true);
  el.readOnly = false;
  el.disabled = true;
  await el.updateComplete;
  expect(surface(el).tabIndex).toBe(-1);
  expect(el.core.insertText('q', 'user')).toBe(false);
  expect(reasons).toContain('disabled');
  el.disabled = false;
  await el.updateComplete;
  expect(el.core.history.depth).toBeGreaterThan(0);
  expect(el.core.insertText('w', 'user')).toBe(true);
});

test('RICH-A01-F12 paste sanitizes, fits the schema and is one undo step', async () => {
  const el = await make({ defaultValue: doc(para('Hello world')) });
  el.setSelection(6);
  const evil =
    '<p onclick="x()">A<script>alert(1)</script><a href="javascript:alert(1)">link</a><img src="javascript:x"><b onmouseover="y">bold</b></p>';
  const depth = el.core.history.depth;
  expect(el.paste({ html: evil })).toBe(true);
  const html = el.toHTML();
  expect(html).not.toMatch(/script|onclick|onmouseover|javascript:/i);
  expect(richTextSchema.validate(el.getValue())).toEqual([]);
  expect(el.core.history.depth).toBe(depth + 1);
  el.undo();
  expect(texts(el)).toEqual(['Hello world']);
  el.setSelection(1);
  el.pasteAsPlainText = true;
  el.paste({ html: '<b>x</b>', text: 'one\ntwo' });
  expect(texts(el)).toEqual(['one', 'twoHello world']);
  el.pasteAsPlainText = false;
  el.transformPastedContent = (nodes) =>
    nodes.map((n) => ({ ...n, content: [{ type: 'text', text: 'T' }] }));
  el.setSelection(1);
  el.paste({ html: '<p>zzz</p>' });
  expect(texts(el)[0]!.startsWith('T')).toBe(true);
  const p = await make({ defaultValue: doc(para('ab')) });
  p.setSelection(2);
  p.paste({ html: '<h1>H</h1><p>P</p>' });
  expect(texts(p)).toEqual(['aH', 'Pb']);
  expect(richTextSchema.validate(p.getValue())).toEqual([]);
});

const rich = doc(
  {
    type: 'heading',
    attrs: { level: 2 },
    content: [
      { type: 'text', text: 'Head ' },
      { type: 'text', text: 'bold', marks: bold },
    ],
  },
  {
    type: 'paragraph',
    content: [
      { type: 'text', text: 'a < b & "c"' },
      { type: 'hard_break' },
      {
        type: 'text',
        text: 'link',
        marks: [{ type: 'link', attrs: { href: 'https://x.test', title: '' } }],
      },
    ],
  },
  {
    type: 'bullet_list',
    content: [
      { type: 'list_item', content: [para('one')] },
      { type: 'list_item', content: [para('two')] },
    ],
  },
  {
    type: 'code_block',
    attrs: { language: 'ts' },
    content: [{ type: 'text', text: 'a  b\n  c' }],
  },
);

test('RICH-A01-F13 JSON round trip is lossless, stable and versioned', async () => {
  const el = await make({ defaultValue: rich });
  let json = el.toJSON();
  for (let i = 0; i < 3; i++) {
    const loaded = fromJSON(richTextSchema, json).doc;
    expect(
      docEquals(
        normalizeDoc(richTextSchema, loaded).doc,
        normalizeDoc(richTextSchema, el.getValue()).doc,
      ),
    ).toBe(true);
    json = toJSONString(richTextSchema, loaded);
  }
  const scrambled = JSON.parse(JSON.stringify(el.getValue())) as RichTextNode;
  expect(toJSONString(richTextSchema, scrambled)).toBe(
    toJSONString(richTextSchema, el.getValue()),
  );
  expect(JSON.parse(el.toJSON())).toMatchObject({
    format: 'warui-richtext',
    version: 1,
  });
  expect(el.toJSON()).toContain('"language":"ts"');
  expect(
    toJSONString(richTextSchema, doc({ type: 'heading', content: [] })),
  ).toContain('"level":1');
  expect(() =>
    fromJSON(richTextSchema, {
      format: 'warui-richtext',
      version: 99,
      doc: rich,
    }),
  ).toThrow(/newer/);
  expect(el.fromJSON(el.toJSON()).ok).toBe(true);
});

test('RICH-A01-F14 HTML round trip keeps the document and escapes output', () => {
  const html = toHTML(rich);
  expect(html).toContain('<h2>Head <strong>bold</strong></h2>');
  expect(html).toContain('a &lt; b &amp; "c"');
  expect(html).not.toMatch(/<script/i);
  const back = fromHTML(html, richTextSchema);
  expect(docEquals(back, normalizeDoc(richTextSchema, rich).doc)).toBe(true);
  expect(toHTML(back, { dataAttributes: true })).toContain('data-attrs');
  const custom = fromHTML(
    '<div><p>Hi <em>there</em></p><script>x</script></div>',
    richTextSchema,
  );
  expect(textContent(custom)).toBe('Hi there');
  expect(toHTML(custom)).toBe('<p>Hi <em>there</em></p>');
});

test('RICH-A01-F15 Markdown round trip, escaping and lossy reports', () => {
  const md = doc(
    {
      type: 'heading',
      attrs: { level: 1 },
      content: [{ type: 'text', text: 'Title' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'plain ' },
        { type: 'text', text: 'bold', marks: bold },
        { type: 'text', text: ' and *stars* _under_ [x]' },
      ],
    },
    {
      type: 'bullet_list',
      content: [
        { type: 'list_item', content: [para('one')] },
        { type: 'list_item', content: [para('two')] },
      ],
    },
    { type: 'blockquote', content: [para('quoted')] },
  );
  const text = toMarkdown(richTextSchema, md);
  expect(text).toContain('# Title');
  expect(text).toContain('**bold**');
  expect(text).toContain('\\*stars\\*');
  expect(fromMarkdown(text, richTextSchema)).toEqual(
    normalizeDoc(richTextSchema, md).doc,
  );
  expect(toMarkdown(richTextSchema, md)).toBe(text);
  const lossy: string[] = [];
  const u = doc({
    type: 'paragraph',
    content: [{ type: 'text', text: 'u', marks: [{ type: 'underline' }] }],
  });
  expect(
    toMarkdown(richTextSchema, u, {
      onLossyConversion: (r) => lossy.push(r.kind),
    }),
  ).toBe('u');
  expect(lossy).toEqual(['mark:underline']);
  const gfm: string[] = [];
  const s = doc({
    type: 'paragraph',
    content: [{ type: 'text', text: 's', marks: [{ type: 'strike' }] }],
  });
  expect(toMarkdown(richTextSchema, s, { flavor: 'gfm' })).toBe('~~s~~');
  toMarkdown(richTextSchema, s, { onLossyConversion: (r) => gfm.push(r.kind) });
  expect(gfm).toEqual(['strike']);
});

test('RICH-A01-F16 position mapping honours bias, deletion and composition', () => {
  const c = new RichTextCore({ value: doc(para('abcdef')) });
  const left = c.trackPosition(4, -1);
  const right = c.trackPosition(4, 1);
  const inside = c.trackPosition(3);
  c.setTextSelection(4);
  c.insertText('XY');
  expect(left.pos).toBe(4);
  expect(right.pos).toBe(6);
  c.setTextSelection(3, 4);
  c.run('deleteSelection');
  expect(inside.deleted).toBe(false);
  c.setTextSelection(1, 4);
  const tr = c.state.tr.delete(1, 4);
  const m = new RichTextMapping(tr.steps.map((s) => s.map));
  expect(m.mapResult(2, 1).deleted).toBe(true);
  c.dispatch(tr);
  expect(left.pos).toBeGreaterThanOrEqual(1);
  const t2 = c.state.tr;
  t2.insertText(1, 1, 'ab');
  t2.delete(2, 4);
  t2.insertText(1, 1, 'z');
  const whole = t2.mapping;
  for (const p of [0, 1, 2, 3, 5]) {
    let seq = p;
    for (const step of t2.steps)
      seq = new RichTextMapping([step.map]).map(seq, 1);
    expect(whole.map(p, 1)).toBe(seq);
    expect(whole.map(p)).toBeLessThanOrEqual(tokensOf(t2.doc).length);
  }
});

test('RICH-A01-F17 filters reject cleanly and appended transactions share the undo step', () => {
  const rejected: string[] = [];
  const c = new RichTextCore({
    value: doc(para('locked'), para('free')),
    maxLength: 12,
    filterTransaction: (tr) =>
      !tr.steps.some((s) => s.from < 8 && s.from > 0) || 'locked paragraph',
  });
  c.on('rejected', (r: { reason: string }) => rejected.push(r.reason));
  const hash = docHash(c.getValue());
  const depth = c.history.depth;
  c.setTextSelection(3);
  expect(c.insertText('x')).toBe(false);
  expect(docHash(c.getValue())).toBe(hash);
  expect(c.history.depth).toBe(depth);
  expect(rejected).toEqual(['locked paragraph']);
  c.setTextSelection(c.nearest(12) ?? 12);
  expect(c.insertText('abcdefghijk')).toBe(false);
  expect(rejected.at(-1)).toBe('maxLength');
  const ids = new RichTextCore({
    value: doc(para('x')),
    appendTransaction: (trs, _o, next) => {
      const first = next.doc.content![0]!;
      if (first.type === 'heading') return null;
      const tr = next.tr;
      tr.replace(0, 1, [{ k: 'o', type: 'heading', attrs: { level: 3 } }]);
      return tr;
    },
  });
  ids.setTextSelection(1);
  ids.insertText('y');
  expect(ids.getValue().content![0]!.type).toBe('heading');
  expect(ids.history.depth).toBe(1);
  ids.undo();
  expect(ids.getValue().content![0]!.type).toBe('paragraph');
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const loop = new RichTextCore({
    value: doc(para('x')),
    appendIterationCap: 5,
    appendTransaction: (_t, _o, next) => next.tr.insertText(1, 1, 'z'),
  });
  loop.setTextSelection(1);
  loop.insertText('a');
  expect(warn).toHaveBeenCalled();
  expect(textContent(loop.getValue()).length).toBeLessThan(40);
});

test('RICH-A01-F18 custom normalizers run in priority order and detect loops', () => {
  const titleFirst = {
    name: 'title-first',
    priority: 1,
    normalize: (d: RichTextNode): RichTextNode | null =>
      d.content?.[0]?.type === 'heading'
        ? null
        : {
            ...d,
            content: [
              { type: 'heading', attrs: { level: 1 }, content: [] },
              ...(d.content ?? []),
            ],
          },
  };
  const c = new RichTextCore({
    value: doc(para('body')),
    normalizers: [titleFirst],
  });
  c.setTextSelection(1);
  c.insertText('!');
  expect(c.getValue().content![0]!.type).toBe('heading');
  expect(c.normalizerState.get('title-first')!.hits).toBe(1);
  expect(c.history.depth).toBe(1);
  c.undo();
  expect(c.getValue().content![0]!.type).toBe('paragraph');
  const order: string[] = [];
  const a = {
    name: 'a',
    priority: 2,
    normalize: () => (order.push('a'), null),
  };
  const b = {
    name: 'b',
    priority: 1,
    normalize: () => (order.push('b'), null),
  };
  const d = new RichTextCore({ value: 'x', normalizers: [a, b] });
  d.setTextSelection(1);
  d.insertText('y');
  expect(order.slice(0, 2)).toEqual(['b', 'a']);
  const errors: unknown[] = [];
  const grow = {
    name: 'grow',
    normalize: (x: RichTextNode): RichTextNode => ({
      ...x,
      content: [...(x.content ?? []), { type: 'paragraph', content: [] }],
    }),
  };
  const e = new RichTextCore({ value: 'x', normalizers: [grow] });
  e.on('error', (p: unknown) => errors.push(p));
  e.setTextSelection(1);
  e.insertText('y');
  expect(errors.length).toBeGreaterThan(0);
  expect(e.normalizerState.get('grow')!.disabled).toBe(true);
});

test('RICH-A01-F19 attributes get defaults, coercion, validation and unsafe urls are refused', async () => {
  const bad: RichTextNode = doc(
    {
      type: 'heading',
      attrs: { level: 7 },
      content: [{ type: 'text', text: 'h' }],
    },
    {
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'l',
          marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
        },
        { type: 'image', attrs: { src: 'javascript:x' } },
      ],
    },
  );
  const coerced = normalizeDoc(richTextSchema, bad, {
    attrPolicy: 'coerce',
  }).doc;
  expect(coerced.content![0]!.attrs).toEqual({ level: 6 });
  expect(JSON.stringify(coerced)).not.toContain('javascript');
  const rejected = normalizeDoc(richTextSchema, bad, {
    attrPolicy: 'reject',
  }).doc;
  expect(rejected.content![0]!.type).not.toBe('heading');
  const missing = normalizeDoc(
    richTextSchema,
    doc({ type: 'heading', content: [{ type: 'text', text: 'm' }] }),
  ).doc;
  expect(missing.content![0]!.attrs).toEqual({ level: 1 });
  const issues: string[] = [];
  const el = await make({ defaultValue: doc(heading(1, 'T')) });
  el.onAttributeError = (i) => issues.push(i.attr);
  el.setSelection(2);
  const depth = el.core.history.depth;
  expect(el.updateAttributes(0, { level: 3 })).toBe(true);
  expect(el.getValue().content![0]!.attrs).toEqual({ level: 3 });
  expect(el.core.history.depth).toBe(depth + 1);
  el.undo();
  expect(el.getValue().content![0]!.attrs).toEqual({ level: 1 });
  el.updateAttributes(0, { level: 9 });
  expect(el.getValue().content![0]!.attrs).toEqual({ level: 6 });
  expect(issues).toContain('level');
  const req = normalizeDoc(
    richTextSchema,
    doc({ type: 'paragraph', content: [{ type: 'mention', attrs: {} }] }),
  ).doc;
  expect(JSON.stringify(req)).not.toContain('mention');
});

test('RICH-A01-F20 atoms move as one step, delete or select first and keep attributes', async () => {
  const mention = { type: 'mention', attrs: { id: 'u1', label: '@ana' } };
  const el = await make({
    defaultValue: doc({
      type: 'paragraph',
      content: [
        { type: 'text', text: 'hi ' },
        mention,
        { type: 'text', text: ' there' },
      ],
    }),
  });
  const atom = tokensOf(el.getValue()).findIndex((t) => t.k === 'l');
  el.setSelection(atom);
  expect(el.moveCaret(1)).toBe(true);
  expect(el.selectionRange.from).toBe(atom + 1);
  expect(el.moveCaret(-1)).toBe(true);
  expect(el.selectionRange.from).toBe(atom);
  expect(el.core.nearest(atom)).toBe(atom);
  el.setSelection(atom + 1);
  el.atomBackspace = 'select';
  el.core.runAsUser('deleteBackward', true);
  expect(el.getSelection().type).toBe('node');
  expect(JSON.stringify(el.getValue())).toContain('u1');
  const depth = el.core.history.depth;
  el.core.runAsUser('deleteBackward', true);
  expect(JSON.stringify(el.getValue())).not.toContain('u1');
  expect(el.core.history.depth).toBe(depth + 1);
  el.undo();
  expect(JSON.stringify(el.getValue())).toContain('"id":"u1"');
  const copy = fromHTML(toHTML(el.getValue()), richTextSchema);
  expect(JSON.stringify(copy)).toContain('"label":"@ana"');
  el.setSelection(1);
  expect(
    el.insertContent({ type: 'mention', attrs: { id: 'u2', label: '@bo' } }),
  ).toBe(true);
  expect(surface(el).querySelectorAll('[data-atom]').length).toBe(2);
});

test('RICH-A01-F21 gap cursor lets typing create a text block between non-text blocks', async () => {
  const el = await make({
    gapCursor: true,
    defaultValue: doc(
      para('top'),
      { type: 'horizontal_rule' },
      { type: 'horizontal_rule' },
      para('end'),
    ),
  });
  el.setSelection(4);
  expect(el.moveCaret(1)).toBe(true);
  expect(el.getSelection()).toMatchObject({ type: 'gap' });
  el.core.insertText('typed');
  expect(el.getValue().content!.map((b) => b.type)).toEqual([
    'paragraph',
    'paragraph',
    'horizontal_rule',
    'horizontal_rule',
    'paragraph',
  ]);
  expect(texts(el)[1]).toBe('typed');
  const off = await make({
    gapCursor: false,
    defaultValue: doc(para('a'), { type: 'horizontal_rule' }),
  });
  off.setSelection(2);
  expect(off.moveCaret(1)).toBe(false);
  const one = await make({
    gapCursor: true,
    defaultValue: doc({ type: 'horizontal_rule' }, para('a')),
  });
  one.selectNode(0);
  expect(one.moveCaret(-1)).toBe(true);
  expect(one.getSelection().type).toBe('gap');
});

test('RICH-A01-F22 composition defers external updates and commits one history step', async () => {
  const el = await make({ defaultValue: doc(para('ab')) });
  el.setSelection(3);
  el.toggleMark('bold');
  const events: string[] = [];
  el.onCompositionStart = () => events.push('start');
  el.onCompositionEnd = () => events.push('end');
  surface(el).dispatchEvent(new CompositionEvent('compositionstart'));
  expect(el.isComposing).toBe(true);
  const depth = el.core.history.depth;
  el.setValue(doc(para('external')), 'external');
  expect(texts(el)).toEqual(['ab']);
  compose(el, 'あ');
  expect(events).toEqual(['start', 'end']);
  expect(el.isComposing).toBe(false);
  expect(texts(el)).toEqual(['external']);
  const plain = await make({ defaultValue: doc(para('ab')) });
  plain.setSelection(3);
  plain.toggleMark('bold');
  surface(plain).dispatchEvent(new CompositionEvent('compositionstart'));
  compose(plain, 'あ');
  expect(texts(plain)).toEqual(['abあ']);
  expect(plain.getValue().content![0]!.content!.at(-1)!.marks).toEqual(bold);
  expect(plain.core.history.depth).toBe(1);
  expect(depth).toBe(0);
});

test('RICH-A01-F23 change events carry changed ranges and coalesce when debounced', () => {
  vi.useFakeTimers();
  const c = new RichTextCore({
    value: doc(para('abcdef')),
    changeDebounce: 50,
  });
  const events: {
    changedRanges: { from: number; to: number }[];
    docChanged: boolean;
  }[] = [];
  c.on('change', (e: (typeof events)[number]) => events.push(e));
  const selections: boolean[] = [];
  c.on('selection', (p: { docChanged: boolean }) =>
    selections.push(p.docChanged),
  );
  c.setTextSelection(2);
  expect(selections).toEqual([false]);
  c.insertText('XX');
  c.setTextSelection(7);
  c.insertText('Y');
  expect(events).toHaveLength(0);
  vi.advanceTimersByTime(60);
  expect(events).toHaveLength(1);
  expect(events[0]!.docChanged).toBe(true);
  expect(events[0]!.changedRanges).toEqual([
    { from: 2, to: 4 },
    { from: 7, to: 8 },
  ]);
  const direct = new RichTextCore({ value: doc(para('abc')) });
  const evs: { changedRanges: { from: number; to: number }[] }[] = [];
  direct.on('change', (e: (typeof evs)[number]) => evs.push(e));
  direct.setTextSelection(2);
  expect(evs).toHaveLength(0);
  direct.insertText('Q');
  expect(evs[0]!.changedRanges).toEqual([{ from: 2, to: 3 }]);
});

test('RICH-A01-F24 steps serialize, rebase and converge across two clients', () => {
  const base = doc(para('hello world'));
  const make2 = () => new RichTextCore({ value: base });
  const a = make2();
  const b = make2();
  const step = new RichTextStep(1, 1, [{ k: 't', ch: 'x' }]);
  expect(
    RichTextStep.fromJSON(
      JSON.parse(JSON.stringify(step.toJSON())) as ReturnType<
        RichTextStep['toJSON']
      >,
    ),
  ).toEqual(step);
  a.setTextSelection(1);
  a.insertText('A1');
  a.setTextSelection(14);
  a.insertText('!');
  b.setTextSelection(1);
  b.insertText('B1');
  b.setTextSelection(7);
  b.insertText('-');
  const sa = [...a.pendingSteps];
  const sb = [...b.pendingSteps];
  const sbOverA = rebaseSteps(sb, sa, 1);
  a.acknowledge(sa.length);
  a.applyRemoteSteps(sbOverA.map((s) => RichTextStep.fromJSON(s.toJSON())));
  b.applyRemoteSteps(sa);
  b.acknowledge(sb.length);
  expect(docHash(a.getValue())).toBe(docHash(b.getValue()));
  b.undo();
  expect(textContent(b.getValue())).toContain('A1');
  expect(a.getVersion()).toBeGreaterThan(0);
});

test('RICH-A01-F25 schema migrations run in order, validate output and reject newer versions', () => {
  const v1 = doc({
    type: 'para_old',
    content: [{ type: 'text', text: 'old' }],
  });
  const m1 = (d: RichTextNode): RichTextNode => ({
    ...d,
    content: d.content!.map((n) =>
      n.type === 'para_old' ? { ...n, type: 'paragraph' } : n,
    ),
  });
  const m2 = (d: RichTextNode): RichTextNode => ({
    ...d,
    content: [
      ...d.content!,
      { type: 'paragraph', content: [{ type: 'text', text: 'v3' }] },
    ],
  });
  const order: number[] = [];
  const { doc: out, report } = migrateDocument(
    richTextSchema,
    { doc: v1, schemaVersion: 1 },
    { 1: (d) => (order.push(1), m1(d)), 2: (d) => (order.push(2), m2(d)) },
    3,
  );
  expect(order).toEqual([1, 2]);
  expect(report).toEqual({ from: 1, to: 3, applied: [1, 2], fallback: false });
  expect(richTextSchema.validate(out)).toEqual([]);
  expect(
    migrateDocument(richTextSchema, { doc: out, schemaVersion: 3 }, {}, 3)
      .report.applied,
  ).toEqual([]);
  expect(() =>
    migrateDocument(
      richTextSchema,
      { doc: out, schemaVersion: 1 },
      { 1: m1 },
      3,
      { failOnMissing: true },
    ),
  ).toThrow(/No migration/);
  const soft = migrateDocument(
    richTextSchema,
    { doc: v1, schemaVersion: 1 },
    { 1: m1 },
    3,
  );
  expect(soft.report.fallback).toBe(true);
  expect(() =>
    migrateDocument(richTextSchema, { doc: out, schemaVersion: 9 }, {}, 3),
  ).toThrow(/newer/);
  expect(
    (
      JSON.parse(toJSONString(richTextSchema, out, { schemaVersion: 3 })) as {
        schemaVersion: number;
      }
    ).schemaVersion,
  ).toBe(3);
  void [typeText, diffStep];
});
