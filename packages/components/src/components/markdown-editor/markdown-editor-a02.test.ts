import { afterEach, expect, test, vi } from 'vitest';
import {
  mdAll,
  mdMake,
  mdPart,
  mdPreview,
  mdRecord,
  mdType,
} from './md-test-kit.js';

afterEach(() => document.body.replaceChildren());

test('MARK-A02-F01 the commonmark core renders standard markdown, keeps GFM syntax literal and reports parses', async () => {
  const el = await mdMake({
    dialect: 'commonmark',
    mode: 'preview',
    defaultValue:
      '# T\n\nSetext\n===\n\n- a\n  - b\n\n> q\nlazy\n\n    code\n\n*e* **s** [l](https://x.y) ![i](a.png)\n\n| a | b |\n| - | - |\n| 1 | 2 |\n',
  });
  expect(el.commonmarkVersion).toBe('0.31.2');
  const html = el.getHtml();
  expect(html).toContain('<h1 id="t">T</h1>');
  expect(html).toContain('<h1 id="setext">Setext</h1>');
  expect(html).toContain('<blockquote>\n<p>q\nlazy</p>');
  expect(html).toContain('<pre><code>code</code></pre>');
  expect(html).toContain('<em>e</em> <strong>s</strong>');
  expect(html).toContain('<img');
  expect(html).not.toContain('<table');
  expect(html).toContain('<p>| a | b |');
  expect(el.getHTML()).toBe(html);
  const preview = mdPart(el, '[part="preview"]') ?? mdPart(el, '.preview');
  const norm = (h: string): string =>
    h.replace(/ data-(?:line|end)="\d+"/g, '').replace(/>\s+</g, '><');
  expect(norm(preview?.innerHTML ?? '')).toBe(norm(html));
  const parses = mdRecord(el, 'war-parse');
  el.setValue('one');
  await el.updateComplete;
  expect(parses).toHaveLength(1);
  expect(parses[0]!.detail['durationMs']).toBeGreaterThanOrEqual(0);
  expect(parses[0]!.detail['dialect']).toBe('commonmark');
  for (const empty of ['', '   \n  ', '﻿']) {
    el.setValue(empty);
    await el.updateComplete;
    expect(el.getHtml()).toBe('');
  }
  el.setValue('- a\n\t- b\n');
  await el.updateComplete;
  expect(el.getHtml()).toContain('<ul>\n<li>b</li>');
  const debounced = await mdMake({
    previewUpdate: 'debounce',
    previewDebounceMs: 20,
  });
  const log = mdRecord(debounced, 'war-parse');
  for (const v of ['a', 'ab', 'abc']) await mdType(debounced, v);
  expect(log).toHaveLength(0);
  await new Promise((r) => setTimeout(r, 60));
  expect(log).toHaveLength(1);
  expect(
    mdPart(el, '[role="region"]')?.getAttribute('aria-label') ?? 'Preview',
  ).toBe('Preview');
});

test('MARK-A02-F02 presets bundle exact extension sets, resolve case-insensitively and fall back with a warning', async () => {
  const el = await mdMake({
    defaultValue: '~~x~~\n\n| a |\n| - |\n| 1 |\n\n::: box\nhi\n:::\n',
    dialect: 'commonmark',
  });
  expect(el.getDialect().preset).toBe('commonmark');
  expect(el.getDialect().enabled).toEqual([]);
  expect(el.getHtml()).not.toContain('<del>');
  const changes = mdRecord(el, 'war-dialectchange');
  el.dialect = 'gfm';
  await el.updateComplete;
  expect(el.getDialect().enabled).toEqual([
    'tables',
    'taskLists',
    'strikethrough',
    'autolinks',
    'footnotes',
  ]);
  expect(el.getHtml()).toContain('<del>x</del>');
  expect(mdPart(el, '[data-role="dialect-live"]')?.textContent?.trim()).toBe(
    'Dialect changed to GFM',
  );
  el.dialect = 'extended';
  await el.updateComplete;
  expect(el.getDialect().enabled).toEqual([
    'tables',
    'taskLists',
    'strikethrough',
    'autolinks',
    'footnotes',
    'definitionLists',
    'admonitions',
    'frontMatter',
    'abbreviations',
    'containers',
  ]);
  expect(el.getHtml()).toContain('data-container="box"');
  expect(changes.map((c) => c.detail['preset'])).toEqual(['gfm', 'extended']);
  expect(changes[1]!.detail['previous']).toBe('gfm');
  expect(el.dialectPresets.gfm).toHaveLength(5);
  expect(el.getDialect().extensions.tables).toBe(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  el.dialect = 'GFM';
  await el.updateComplete;
  expect(el.getDialect().preset).toBe('gfm');
  expect(warn).not.toHaveBeenCalled();
  el.dialect = 'bogus';
  await el.updateComplete;
  expect(el.getDialect().preset).toBe('commonmark');
  expect(warn).toHaveBeenCalledTimes(1);
  expect(String(warn.mock.calls[0]![0])).toContain('bogus');
  warn.mockRestore();
  el.dialect = 'gfm';
  el.dialectOptions = { tables: false };
  await el.updateComplete;
  expect(el.getDialect().extensions.tables).toBe(false);
  expect(el.getDialect().preset).toBe('gfm');
});

test('MARK-A02-F03 double tildes strike through, single tildes only when enabled, runs of three or more never do', async () => {
  const el = await mdMake({
    dialect: 'gfm',
    defaultValue: '~~double~~ ~single~ \\~~esc\\~~',
  });
  let html = el.getHtml();
  expect(html).toContain('<del>double</del>');
  expect(html).toContain('~single~');
  expect(html).toContain('~~esc~~');
  expect(html).not.toContain('<del>single');
  el.extensions = { strikethrough: { singleTilde: true } };
  await el.updateComplete;
  html = el.getHtml();
  expect(html).toContain('<del>single</del>');
  expect(html).toContain('<del>double</del>');
  expect(el.getDialect().options.strikethrough.singleTilde).toBe(true);
  el.extensions = undefined;
  el.setValue('~~~three~~~ and ~~ a~~');
  await el.updateComplete;
  expect(el.getHtml()).not.toContain('<del>');
  el.setValue('~~**bold** in~~ **a ~~b~~ c** `~~code~~` ~~open');
  await el.updateComplete;
  html = el.getHtml();
  expect(html).toContain('<del><strong>bold</strong> in</del>');
  expect(html).toContain('<strong>a <del>b</del> c</strong>');
  expect(html).toContain('<code>~~code~~</code>');
  expect(html).toContain('~~open');
  el.extensions = { strikethrough: false };
  await el.updateComplete;
  expect(el.getHtml()).not.toContain('<del>');
  expect(el.getHtml()).toContain('~~');
  el.dialect = 'commonmark';
  el.extensions = undefined;
  await el.updateComplete;
  expect(el.getHtml()).toContain('~~b~~');
});

test('MARK-A02-F04 pipe tables render semantic tables with alignment modes, a scroll wrapper and strict recognition', async () => {
  const src =
    '| Name | Default | Note |\n| :--- | ---: | :---: |\n| `a` | 1 \\| 2 |\n| b | 3 | x | extra |\n';
  const el = await mdMake({ dialect: 'gfm', defaultValue: src });
  const html = el.getHtml();
  expect(html).toContain(
    '<thead><tr><th scope="col" class="align-left">Name</th>',
  );
  expect(html).toContain('<th scope="col" class="align-right">Default</th>');
  expect(html).toContain('<th scope="col" class="align-center">Note</th>');
  expect(html).toContain(
    '<td class="align-right">1 | 2</td><td class="align-center"></td>',
  );
  expect(html).not.toContain('extra');
  expect(html.match(/<tr>/g)).toHaveLength(3);
  expect(html).toContain(
    '<div class="table-scroll" tabindex="0" role="region" aria-label="Table">',
  );
  el.extensions = { tables: { alignmentMode: 'attribute' } };
  await el.updateComplete;
  expect(el.getHtml()).toContain('<th scope="col" align="right">Default</th>');
  el.extensions = { tables: { alignmentMode: 'style' } };
  await el.updateComplete;
  expect(el.getHtml()).toContain('style="text-align: center"');
  el.extensions = { tables: { scrollable: false } };
  await el.updateComplete;
  expect(el.getHtml()).not.toContain('table-scroll');
  el.extensions = undefined;
  el.setValue('| a | b |\n| - |\n| 1 | 2 |\n');
  await el.updateComplete;
  expect(el.getHtml()).not.toContain('<table');
  el.setValue('| only | header |\n| --- | --- |\n');
  await el.updateComplete;
  expect(el.getHtml()).toContain('<thead>');
  expect(el.getHtml()).not.toContain('<tbody>');
  el.setValue('| 名前 | x |\n| - | - |\n| 日本語 | `a\\|b` |\n');
  await el.updateComplete;
  expect(el.getHtml()).toContain('<td>日本語</td>');
  el.dialect = 'commonmark';
  await el.updateComplete;
  expect(el.getHtml()).not.toContain('<table');
  const parses = mdRecord(el, 'war-parse');
  el.dialect = 'gfm';
  await el.updateComplete;
  expect(parses).toHaveLength(1);
  const rich = await mdMake({ mode: 'wysiwyg', defaultValue: src });
  expect(rich.richElement?.querySelector('.table-scroll')).toBeNull();
  expect(rich.richElement?.querySelector('table')).not.toBeNull();
});

test('MARK-A02-F05 task lists render checkboxes and an interactive toggle edits one source character', async () => {
  const src =
    '- [ ] open\n- [x] done\n- [X] caps\n1. [ ] ordered\n- [] no\n- [ ]x\n> - [ ] quoted\n';
  const el = await mdMake({ dialect: 'gfm', mode: 'split', defaultValue: src });
  let html = el.getHtml();
  expect(html.match(/type="checkbox"/g)).toHaveLength(5);
  expect(html.match(/ checked>/g)).toHaveLength(2);
  expect(html.match(/ disabled/g)).toHaveLength(5);
  expect(html).toContain('<span class="task-text" id="task-1">open</span>');
  expect(html).toContain('aria-labelledby="task-1"');
  expect(html).toContain('[] no');
  expect(html).toContain('[ ]x');
  const boxes = mdAll(el, '.preview input[type="checkbox"]');
  expect(boxes.every((b) => (b as HTMLInputElement).disabled)).toBe(true);
  el.extensions = { taskLists: { interactive: true } };
  await el.updateComplete;
  const toggles = mdRecord(el, 'war-tasktoggle');
  const open = mdAll(el, '.preview input[data-task-line="1"]')[0]!;
  expect((open as HTMLInputElement).disabled).toBe(false);
  open.click();
  await el.updateComplete;
  const next = el.getValue();
  expect(next).toBe(src.replace('- [ ] open', '- [x] open'));
  let diff = 0;
  for (let i = 0; i < src.length; i++) if (src[i] !== next[i]) diff++;
  expect(diff).toBe(1);
  expect(toggles[0]!.detail).toEqual({ line: 1, checked: true, text: 'open' });
  expect(el.undo()).toBe(true);
  await el.updateComplete;
  expect(el.getValue()).toBe(src);
  expect(el.toggleTask(7)).toBe(true);
  expect(el.getValue()).toContain('> - [x] quoted');
  expect(el.toggleTask(7)).toBe(false);
  expect(el.toggleTask(4)).toBe(true);
  expect(el.toggleTask(5)).toBeUndefined();
  expect(el.toggleTask(99)).toBeUndefined();
  expect(toggles.at(-1)!.detail['line']).toBe(4);
  el.toggleTask(2);
  el.toggleTask(2);
  el.toggleTask(2);
  expect(el.getValue().split('\n')[1]).toBe('- [ ] done');
  el.readOnly = true;
  await el.updateComplete;
  const attempts = mdRecord(el, 'war-editattempt');
  expect(el.toggleTask(1)).toBeUndefined();
  expect(attempts).toHaveLength(1);
  el.readOnly = false;
  el.extensions = { taskLists: { interactive: false } };
  await el.updateComplete;
  html = el.getHtml();
  expect(html).toContain(' disabled');
  el.dialect = 'commonmark';
  el.extensions = undefined;
  await el.updateComplete;
  expect(el.getHtml()).not.toContain('checkbox');
  expect(el.toggleTask(1)).toBeUndefined();
});

test('MARK-A02-F06 angle autolinks always work, bare URLs need the extension, unsafe schemes never link', async () => {
  const src =
    '<https://a.example/x> <me@a.example> https://b.example/p. www.c.example, (https://d.example/a_(b)) mail+tag@e.example javascript:alert(1) `https://code.example` [https://in.example](https://t.example) ftp://f.example/x https://münchen.example/ü';
  const el = await mdMake({ dialect: 'commonmark', defaultValue: src });
  let html = el.getHtml();
  expect(html).toContain(
    '<a href="https://a.example/x">https://a.example/x</a>',
  );
  expect(html).toContain('<a href="mailto:me@a.example">me@a.example</a>');
  expect(html).not.toContain('href="https://b.example');
  el.dialect = 'gfm';
  const created = mdRecord(el, 'war-linkcreate');
  await el.updateComplete;
  html = el.getHtml();
  expect(html).toContain(
    '<a href="https://b.example/p">https://b.example/p</a>.',
  );
  expect(html).toContain('<a href="http://www.c.example">www.c.example</a>,');
  expect(html).toContain(
    '<a href="https://d.example/a_(b)">https://d.example/a_(b)</a>)',
  );
  expect(html).toContain('<a href="mailto:mail+tag@e.example">');
  expect(html).not.toContain('href="javascript');
  expect(html).toContain('<code>https://code.example</code>');
  expect(html).toContain('<a href="https://t.example">https://in.example</a>');
  expect(html).not.toContain('href="ftp:');
  expect(html).toContain('href="https://münchen.example/ü"');
  expect(created.map((c) => c.detail['kind'])).toEqual([
    'url',
    'www',
    'url',
    'email',
    'url',
  ]);
  el.extensions = {
    autolinks: { protocols: ['http', 'https', 'ftp', 'javascript'] },
  };
  await el.updateComplete;
  html = el.getHtml();
  expect(html).toContain('href="ftp://f.example/x"');
  expect(html).not.toContain('href="javascript');
  el.extensions = { autolinks: false };
  await el.updateComplete;
  html = el.getHtml();
  expect(html).not.toContain('href="https://b.example');
  expect(html).toContain('href="https://a.example/x"');
  el.extensions = undefined;
  el.linkTarget = '_blank';
  await el.updateComplete;
  expect(el.getHtml()).toContain('target="_blank" rel="noopener noreferrer"');
  el.linkRel = 'nofollow';
  await el.updateComplete;
  expect(el.getHtml()).toContain('rel="nofollow"');
});

test('MARK-A02-F07 footnotes number by first reference, prefix ids, omit unreferenced definitions and report getFootnotes()', async () => {
  const src =
    'B[^b] then A[^a] and B again[^B] and self[^s] and a ghost[^none].\n\n| c |\n| - |\n| cell[^t] |\n\n[^a]: First *note*.\n\n    Second paragraph.\n\n    - item\n\n[^b]: Bee.\n[^s]: Loops to [^s].\n[^t]: In table.\n[^unused]: Never used.\n';
  const el = await mdMake({ dialect: 'gfm', defaultValue: src });
  let html = el.getHtml();
  const order = [...html.matchAll(/id="fn-([a-z]+)"/g)].map((m) => m[1]);
  expect(order).toEqual(['b', 'a', 's', 't']);
  expect(html).toContain(
    '<sup class="footnote-ref"><a href="#fn-b" id="fnref-b" role="doc-noteref">1</a></sup>',
  );
  expect(html).toContain('id="fnref-b-2"');
  expect(html).toContain('[^none]');
  expect(html).not.toContain('Never used');
  expect(html).toContain('<p>Second paragraph.</p>');
  expect(html).toContain('<li>item</li>');
  expect(html).toContain('aria-label="Footnotes"');
  expect(html).toContain('class="footnote-back"');
  const notes = el.getFootnotes();
  expect(notes.map((n) => [n.label, n.number, n.refCount])).toEqual([
    ['b', 1, 2],
    ['a', 2, 1],
    ['s', 3, 2],
    ['t', 4, 1],
  ]);
  expect(notes[0]!.node.t).toBe('footdef');
  el.extensions = { footnotes: { idPrefix: 'p1-', sectionLabel: 'Notes' } };
  await el.updateComplete;
  html = el.getHtml();
  expect(html).toContain('href="#p1-fn-b" id="p1-fnref-b"');
  expect(html).toContain('id="p1-fn-a"');
  expect(html).toContain('aria-label="Notes"');
  expect(html).not.toContain('id="fn-');
  el.extensions = { footnotes: false };
  await el.updateComplete;
  expect(el.getHtml()).toContain('[^b]');
  expect(el.getFootnotes()).toEqual([]);
  el.dialect = 'commonmark';
  el.extensions = undefined;
  await el.updateComplete;
  expect(el.getHtml()).not.toContain('footnote');
});

test('MARK-A02-F08 extensions resolve as preset, then overrides, then options; setExtension re-parses once', async () => {
  const el = await mdMake({
    dialect: 'gfm',
    defaultValue: '~~a~~ ~b~\n\n| x |\n| - |\n| 1 |\n',
    dialectOptions: { tables: false },
    extensions: { tables: true, strikethrough: { singleTilde: true } },
  });
  const resolved = el.getDialect();
  expect(resolved.preset).toBe('gfm');
  expect(resolved.extensions.tables).toBe(true);
  expect(resolved.options.strikethrough.singleTilde).toBe(true);
  expect(el.getHtml()).toContain('<table');
  el.extensions = { tables: { enabled: false } };
  await el.updateComplete;
  expect(el.getDialect().extensions.tables).toBe(false);
  el.extensions = undefined;
  await el.updateComplete;
  expect(el.getDialect().extensions.tables).toBe(false);
  el.dialectOptions = undefined;
  await el.updateComplete;
  const before = el.parseCount;
  const changes = mdRecord(el, 'war-dialectchange');
  expect(el.setExtension('strikethrough', false)).toBe(true);
  await el.updateComplete;
  el.getHtml();
  expect(el.parseCount - before).toBe(1);
  expect(changes).toHaveLength(1);
  expect(JSON.parse(JSON.stringify(el.getDialect()))).toEqual(el.getDialect());
  expect(changes[0]!.detail['extensions']).toEqual(el.getDialect().extensions);
  expect(el.getDialect().extensions.strikethrough).toBe(false);
  const base = el.parseCount;
  for (let i = 0; i < 10; i++) el.setExtension('tables', i % 2 === 0);
  await el.updateComplete;
  el.getHtml();
  expect(el.parseCount - base).toBe(1);
  expect(el.getDialect().extensions.tables).toBe(false);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  expect(el.setExtension('nope' as never, true)).toBe(false);
  expect(warn).toHaveBeenCalledTimes(1);
  warn.mockRestore();
  expect(el.getDialect().extensions).not.toHaveProperty('nope');
  el.extensions = { admonitions: true, containers: false };
  await el.updateComplete;
  expect(el.getDialect().implied).toEqual(['containers']);
  el.extensions = { tables: false };
  await el.updateComplete;
  el.dialectOptions = { tables: false };
  await el.updateComplete;
  expect(el.getDialect().extensions.tables).toBe(false);
  const same = mdRecord(el, 'war-dialectchange');
  el.extensions = { tables: false };
  await el.updateComplete;
  expect(same).toHaveLength(0);
});

test('MARK-A02-F09 the html policy escapes by default and sanitize removes unsafe markup with source positions', async () => {
  const src =
    'Intro <b onclick="x()">bold</b> and <script>bad()</script> done.\n\n<div class="k" onmouseover="y()">\n<a href="javascript:alert(1)">js</a>\n<img src="data:text/html;base64,AAA">\n</div>\n\n- item\n\n  <style>p{}</style>\n\n<span unclosed\n';
  const el = await mdMake({ defaultValue: src });
  expect(el.htmlPolicy).toBe('escape');
  let html = el.getHtml();
  expect(html).toContain('&lt;b onclick');
  expect(html).not.toContain('<b ');
  expect(html).toContain('&lt;div class');
  el.htmlPolicy = 'strip';
  await el.updateComplete;
  html = el.getHtml();
  expect(html).not.toContain('onclick');
  expect(html).not.toContain('<div');
  expect(html).toContain('Intro bold and bad() done.');
  const events = mdRecord(el, 'war-htmlsanitized');
  el.htmlPolicy = 'sanitize';
  el.htmlAllowlist = {
    tags: ['script', 'style', 'mark'],
    attributes: { b: ['onclick', 'title'], div: ['onmouseover', 'class'] },
  };
  el.mode = 'preview';
  await el.updateComplete;
  html = el.getHtml();
  expect(html).toContain('<b>bold</b>');
  expect(html).not.toContain('onclick');
  expect(html).not.toContain('<script');
  expect(html).not.toContain('<style');
  expect(html).not.toContain('onmouseover');
  expect(html).toContain('<div class="k">');
  expect(html).not.toContain('javascript:');
  expect(html).not.toContain('data:text/html');
  expect(html).toContain('bad()');
  expect(events.length).toBeGreaterThan(0);
  const removed = events.at(-1)!.detail['removed'] as {
    kind: string;
    name: string;
    line: number;
    column: number;
  }[];
  const find = (name: string) => removed.find((r) => r.name === name)!;
  expect(find('script')).toMatchObject({ kind: 'tag', line: 1 });
  expect(find('script').column).toBe(
    src.split('\n')[0]!.indexOf('<script') + 1,
  );
  expect(find('b[onclick]')).toMatchObject({ kind: 'attribute', line: 1 });
  expect(find('div[onmouseover]')).toMatchObject({
    kind: 'attribute',
    line: 3,
  });
  expect(
    removed.some((r) => r.kind === 'url' && r.name.startsWith('javascript')),
  ).toBe(true);
  expect(removed.some((r) => r.name === 'style')).toBe(true);
  el.htmlPolicy = 'allow';
  el.sanitize = false;
  await el.updateComplete;
  expect(el.getHtml()).toContain('<script>bad()</script>');
  el.sanitize = true;
  await el.updateComplete;
  expect(el.getHtml()).not.toContain('<script');
});

test('MARK-A02-F10 heading ids are unique and stable, slugify gets text and node, getOutline nests headings', async () => {
  const src =
    '# Intro\n\nSetext\n======\n\n## Intro\n\n## Intro\n\n### \n\n## !!!\n\n## ¿Qué tal?\n\n<h2 id="user">x</h2>\n\n## User\n\n[^x]: n\n\n## fn-x\n\nText[^x]\n';
  const el = await mdMake({ dialect: 'gfm', defaultValue: src });
  let html = el.getHtml();
  expect(html).toContain('<h1 id="intro">Intro</h1>');
  expect(html).toContain('<h1 id="setext">Setext</h1>');
  expect(html).toContain('<h2 id="intro-1">Intro</h2>');
  expect(html).toContain('<h2 id="intro-2">Intro</h2>');
  expect(html).toContain('<h2 id="user-1">User</h2>');
  expect(html).toContain('<h2 id="fn-x-1">fn-x</h2>');
  expect(html).toContain('<h2 id="que-tal">¿Qué tal?</h2>');
  expect(html).toContain('<h3 id="section"></h3>');
  expect(html).toContain('<h2 id="section-1">!!!</h2>');
  const outline = el.getOutline();
  expect(outline).toHaveLength(2);
  expect(outline[0]).toMatchObject({
    level: 1,
    text: 'Intro',
    id: 'intro',
    line: 1,
  });
  expect(outline[1]!.children.map((c) => c.id)).toContain('intro-1');
  const intro2 = outline[1]!.children.find((c) => c.id === 'intro-2')!;
  expect(intro2.line).toBe(8);
  expect(intro2.children.map((c) => c.level)).toEqual([3]);
  const ids = [...html.matchAll(/<h[1-6] id="([^"]+)"/g)].map((m) => m[1]);
  expect(new Set(ids).size).toBe(ids.length);
  el.setValue(`${src}\nappended paragraph\n`);
  await el.updateComplete;
  expect(el.getOutline().map((o) => o.id)).toEqual(outline.map((o) => o.id));
  const seen: [string, string][] = [];
  el.slugify = (text, node) => {
    seen.push([text, (node as { t: string }).t]);
    return text.toUpperCase();
  };
  el.headingIdPrefix = 'doc-';
  await el.updateComplete;
  html = el.getHtml();
  expect(html).toContain('<h1 id="doc-INTRO">Intro</h1>');
  expect(seen[0]).toEqual(['Intro', 'heading']);
  el.headingIds = false;
  await el.updateComplete;
  expect(el.getHtml()).toContain('<h1>Intro</h1>');
  expect(el.getOutline()[0]!.id).toBe('');
  el.headingIds = true;
  el.slugify = undefined;
  el.headingIdPrefix = '';
  el.setValue('# One\n');
  await el.updateComplete;
  const changes = mdRecord(el, 'war-outlinechange');
  el.setValue('# One\n\n## Two\n');
  await el.updateComplete;
  expect(changes).toHaveLength(1);
  expect(changes[0]!.detail['outline'] as unknown[]).toHaveLength(1);
  el.setValue('# One\n\n## Two\n\nmore text\n');
  await el.updateComplete;
  expect(changes).toHaveLength(1);
  el.setValue('');
  await el.updateComplete;
  expect(el.getOutline()).toEqual([]);
});

test('MARK-A02-F11 definition lists render dl, dt and dd with multiple definitions and block bodies', async () => {
  const el = await mdMake({ dialect: 'extended' });
  const r = (v: string): string => {
    el.setValue(v);
    return el.getHtml();
  };
  expect(r('Term\n: Definition')).toBe(
    '<dl><dt>Term</dt><dd>Definition</dd></dl>',
  );
  expect(r('Term\n: One\n: Two')).toBe(
    '<dl><dt>Term</dt><dd>One</dd><dd>Two</dd></dl>',
  );
  expect(r('A\n: a\n\nB\n: b')).toBe(
    '<dl><dt>A</dt><dd>a</dd><dt>B</dt><dd>b</dd></dl>',
  );
  const multi = r(
    'Term\n: First para\n\n    Second para\n\n    - item\n: Next',
  );
  expect(multi).toContain('<dd><p>First para</p>\n<p>Second para</p>');
  expect(multi).toContain('<li>item</li>');
  expect(multi).toContain('<dd>Next</dd>');
  expect(r('*Em* [link](https://x.y)\n: def')).toContain(
    '<dt><em>Em</em> <a href="https://x.y">link</a></dt>',
  );
  expect(r(': orphan colon')).toBe('<p>: orphan colon</p>');
  expect(r('- item\n\n  Term\n  : Def')).toContain(
    '<dl><dt>Term</dt><dd>Def</dd></dl>',
  );
  expect(r('Term\n\n: Spaced')).toContain('<dd>Spaced</dd>');
  el.extensions = { definitionLists: { tight: false } };
  await el.updateComplete;
  expect(el.getHtml()).toContain('<dd><p>Spaced</p></dd>');
  el.extensions = undefined;
  el.dialect = 'gfm';
  await el.updateComplete;
  expect(r('Term\n: Definition')).toBe('<p>Term\n: Definition</p>');
  el.dialect = 'commonmark';
  await el.updateComplete;
  expect(el.getHtml()).toBe('<p>Term\n: Definition</p>');
});

test('MARK-A02-F12 abbreviations wrap whole case-sensitive words outside code and merge with globals', async () => {
  const src =
    'HTML and html, XHTML, W3C and W3 and e.g. here. `HTML` [HTML](https://html.example/HTML)\n\nBefore def: CSS.\n\n```\nHTML code\n```\n\n| HTML |\n| - |\n| HTML |\n\n*[HTML]: HyperText Markup Language\n*[W3C]: World Wide Web Consortium\n*[W3]: Short\n*[e.g.]: for example\n*[CSS]: Cascading Style Sheets\n';
  const el = await mdMake({ dialect: 'extended', defaultValue: src });
  const html = el.getHtml();
  expect(html).toContain(
    '<abbr title="HyperText Markup Language">HTML</abbr> and html',
  );
  expect(html).toContain('XHTML,');
  expect(html).not.toContain('<abbr title="HyperText Markup Language">XHTML');
  expect(html).toContain(
    '<abbr title="World Wide Web Consortium">W3C</abbr> and <abbr title="Short">W3</abbr>',
  );
  expect(html).toContain('<abbr title="for example">e.g.</abbr> here');
  expect(html).toContain('<code>HTML</code>');
  expect(html).toContain('<a href="https://html.example/HTML"><abbr');
  expect(html).toContain('<pre><code>HTML code</code></pre>');
  expect(html).toContain('<abbr title="Cascading Style Sheets">CSS</abbr>.');
  expect(html).toContain(
    '<td><abbr title="HyperText Markup Language">HTML</abbr></td>',
  );
  expect(html).not.toContain('*[');
  expect(html).not.toContain('HyperText Markup Language</p>');
  expect(el.getAbbreviations()).toEqual({
    HTML: 'HyperText Markup Language',
    W3C: 'World Wide Web Consortium',
    W3: 'Short',
    'e.g.': 'for example',
    CSS: 'Cascading Style Sheets',
  });
  el.extensions = {
    abbreviations: {
      globals: { API: 'Application Programming Interface', CSS: 'overridden?' },
    },
  };
  el.setValue('API CSS\n\n*[CSS]: Doc wins\n');
  await el.updateComplete;
  expect(el.getAbbreviations()).toEqual({
    API: 'Application Programming Interface',
    CSS: 'Doc wins',
  });
  expect(el.getHtml()).toContain('<abbr title="Doc wins">CSS</abbr>');
  el.extensions = { abbreviations: false };
  await el.updateComplete;
  expect(el.getHtml()).toContain('*[CSS]: Doc wins');
  expect(el.getAbbreviations()).toEqual({});
});

test('MARK-A02-F13 containers nest by colon count, run to the end when unclosed and use registered renderers', async () => {
  const el = await mdMake({ dialect: 'extended' });
  const r = (v: string): string => {
    el.setValue(v);
    return el.getHtml();
  };
  expect(r('::: box Title here\nbody\n:::')).toBe(
    '<div class="war-container war-container--box" data-container="box"><p>body</p></div>',
  );
  const nested = r(':::: outer\n::: inner\nx\n:::\ny\n::::\nafter');
  expect(nested).toContain(
    'war-container--outer" data-container="outer"><div class="war-container war-container--inner"',
  );
  expect(nested).toContain('<p>y</p></div>\n<p>after</p>');
  expect(r('::: open\nnever closed\n\nstill inside')).toBe(
    '<div class="war-container war-container--open" data-container="open"><p>never closed</p>\n<p>still inside</p></div>',
  );
  expect(r('- item\n\n  ::: inner\n  text\n:::\nout')).toContain('</ul>');
  expect(r('```\n::: box\n```')).toBe('<pre><code>::: box</code></pre>');
  expect(r('::: box\n```\n:::\n```\n:::\nafter')).toContain(
    '<pre><code>:::</code></pre>',
  );
  expect(r('::: Weird_Name\nx\n:::')).toContain('war-container--weird_name');
  const deep =
    Array.from({ length: 12 }, (_, i) => `${':'.repeat(15 - i)} d${i}`).join(
      '\n',
    ) +
    '\ncore\n' +
    Array.from({ length: 12 }, (_, i) => ':'.repeat(4 + i)).join('\n');
  const depth = r(deep);
  expect(depth.match(/war-container--d\d+"/g)).toHaveLength(12);
  expect(depth).toContain('<p>core</p>');
  const seen: Record<string, unknown>[] = [];
  const off = el.registerContainer('card', (c) => {
    seen.push({
      name: c.name,
      args: c.args,
      children: c.children,
      position: c.position,
    });
    return `<section class="card">${c.children}</section>`;
  });
  expect(r('x\n\n::: card big wide\ninside\n:::')).toContain(
    '<section class="card"><p>inside</p></section>',
  );
  expect(seen[0]).toMatchObject({
    name: 'card',
    args: 'big wide',
    children: '<p>inside</p>',
  });
  expect(seen[0]!['position']).toEqual({
    start: { line: 3, column: 1 },
    end: { line: 5, column: 1 },
  });
  off();
  await el.updateComplete;
  expect(el.getHtml()).toContain('war-container--card');
  el.extensions = { containers: { unknown: 'strip' } };
  await el.updateComplete;
  expect(el.getHtml()).not.toContain('card');
  el.extensions = { containers: { unknown: 'paragraph' } };
  await el.updateComplete;
  expect(el.getHtml()).toContain('<p>::: card big wide</p>');
  el.dialect = 'gfm';
  el.extensions = undefined;
  await el.updateComplete;
  expect(el.getHtml()).toContain('<p>::: card big wide');
});

test('MARK-A02-F14 admonitions parse from containers and block-quote alerts into one node shape', async () => {
  const el = await mdMake({ dialect: 'extended' });
  const r = (v: string): string => {
    el.setValue(v);
    return el.getHtml();
  };
  const box = (html: string): string =>
    html.replace(/<span class="war-admonition-icon"[^>]*><\/span>/g, '');
  const a = box(r('::: warning Careful now\nbody *x*\n:::'));
  expect(a).toBe(
    '<div class="war-admonition war-admonition--warning" role="note" data-kind="warning"><p class="war-admonition-title">Careful now</p><p>body <em>x</em></p></div>',
  );
  const b = box(r('> [!WARNING] Careful now\n> body *x*'));
  expect(b).toBe(a);
  expect(box(r('::: tip\nx\n:::'))).toContain(
    '<p class="war-admonition-title">Tip</p>',
  );
  expect(box(r('> [!note]\n> x'))).toContain('war-admonition--note');
  expect(box(r('> [!NOTE]\n> x'))).toContain('data-kind="note"');
  expect(r('> text\n> [!NOTE]\n> x')).toContain('<blockquote>');
  expect(r('> [!UNKNOWN]\n> x')).toContain('<blockquote>');
  const closed = box(r('> [!DANGER]- Hidden\n> body'));
  expect(closed).toContain(
    '<details class="war-admonition war-admonition--danger" data-kind="danger"><summary class="war-admonition-title">Hidden</summary>',
  );
  expect(box(r('> [!DANGER]+ Open\n> body'))).toContain(
    'data-kind="danger" open>',
  );
  expect(box(r('::: note- Folded\nx\n:::'))).toContain('<details');
  expect(box(r('- item\n\n  > [!TIP]\n  > nested'))).toContain(
    '<li><p>item</p>',
  );
  expect(r('- item\n\n  > [!TIP]\n  > nested')).toContain(
    'war-admonition--tip',
  );
  const ast = el.parsed.blocks[0]!;
  el.setValue('> [!TIP] T\n> c');
  expect(el.parsed.blocks[0]).toMatchObject({
    t: 'admonition',
    kind: 'tip',
    title: 'T',
    syntax: 'quote',
    collapsible: null,
  });
  el.setValue('::: tip T\nc\n:::');
  expect(el.parsed.blocks[0]).toMatchObject({
    t: 'admonition',
    kind: 'tip',
    title: 'T',
    syntax: 'container',
  });
  void ast;
  el.registerAdmonitionType('Idea', { label: 'Idée', icon: 'bulb' });
  el.setValue('::: idea\nx\n:::');
  await el.updateComplete;
  expect(el.getHtml()).toContain('data-icon="bulb"');
  expect(el.getHtml()).toContain('>Idée</p>');
  el.extensions = { admonitions: { syntax: 'quote' } };
  el.setValue('::: tip\nx\n:::\n\n> [!TIP]\n> y');
  await el.updateComplete;
  const only = el.getHtml();
  expect(only).toContain('war-container--tip');
  expect(only.match(/war-admonition--tip/g)).toHaveLength(1);
  el.extensions = { containers: false, admonitions: { syntax: 'both' } };
  el.setValue('::: tip\nx\n:::\n\n::: custom\ny\n:::');
  await el.updateComplete;
  const alone = el.getHtml();
  expect(alone).toContain('war-admonition--tip');
  expect(alone).toContain('::: custom');
  el.extensions = { admonitions: false };
  el.setValue('> [!TIP]\n> y');
  await el.updateComplete;
  expect(el.getHtml()).toContain('<blockquote>');
});

test('MARK-A02-F15 front matter is read at the start only, parsed from YAML or TOML and hidden from the output', async () => {
  const yaml =
    '---\ntitle: "Hello: world"\ndraft: false\ncount: 3\ntags: [a, "b c", 1]\nauthor:\n  name: Ana\n  langs:\n    - es\n    - en\nnotes: |\n  line one\n  line two\n# comment\nempty:\n---\n# Body\n';
  const el = await mdMake({ dialect: 'extended', defaultValue: yaml });
  const fm = el.getFrontMatter()!;
  expect(fm.format).toBe('yaml');
  expect(fm.error).toBeNull();
  expect(fm.raw).toContain('title: "Hello: world"');
  expect(fm.data).toEqual({
    title: 'Hello: world',
    draft: false,
    count: 3,
    tags: ['a', 'b c', 1],
    author: { name: 'Ana', langs: ['es', 'en'] },
    notes: 'line one\nline two',
    empty: null,
  });
  const html = el.getHtml();
  expect(html).toBe('<h1 id="body">Body</h1>');
  const changes = mdRecord(el, 'war-frontmatterchange');
  el.setValue(
    '+++\ntitle = "T"\nn = 2\nlist = [1, 2]\n[server]\nhost = "h"\n+++\ntext',
  );
  await el.updateComplete;
  expect(el.getFrontMatter()).toMatchObject({
    format: 'toml',
    data: { title: 'T', n: 2, list: [1, 2], server: { host: 'h' } },
    error: null,
  });
  expect(changes).toHaveLength(1);
  el.setValue('﻿---\na: 1\n---\nx');
  await el.updateComplete;
  expect(el.getFrontMatter()!.data).toEqual({ a: 1 });
  el.setValue('\n---\na: 1\n---\nx');
  await el.updateComplete;
  expect(el.getFrontMatter()).toBeNull();
  expect(el.getHtml()).toContain('<hr>');
  el.setValue('---\na: 1\nno close');
  await el.updateComplete;
  expect(el.getFrontMatter()).toBeNull();
  el.setValue('---\n---\nbody');
  await el.updateComplete;
  expect(el.getFrontMatter()).toMatchObject({
    raw: '',
    data: null,
    error: null,
  });
  el.setValue('---\nkey: [unclosed\n---\nbody');
  await el.updateComplete;
  expect(el.getFrontMatter()!.error).toMatch(/\]/);
  expect(el.getFrontMatter()!.data).toBeNull();
  expect(el.getHtml()).toBe('<p>body</p>');
  el.setValue('text\n\n---\nnot: frontmatter\n---\n');
  await el.updateComplete;
  expect(el.getFrontMatter()).toBeNull();
  el.extensions = {
    frontMatter: { parser: (raw, format) => ({ custom: raw.length, format }) },
  };
  el.setValue('---\nabc\n---\nx');
  await el.updateComplete;
  expect(el.getFrontMatter()!.data).toEqual({ custom: 3, format: 'yaml' });
  el.extensions = { frontMatter: { formats: ['toml'] } };
  await el.updateComplete;
  expect(el.getFrontMatter()).toBeNull();
  el.extensions = { frontMatter: false };
  await el.updateComplete;
  expect(el.getHtml()).toContain('<hr>');
  el.dialect = 'commonmark';
  el.extensions = undefined;
  await el.updateComplete;
  expect(el.getHtml()).toContain('<hr>');
});

test('MARK-A02-F16 getAst returns a plain JSON tree with positions on every node and a depth-first walk', async () => {
  const src =
    '# Title *em*\n\nPara with `code` and [link](https://x.y "t") text.\n\n- [x] one\n- two\n\n> quote **bold**\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n```js\nlet a;\n```\n\n[^1]: note\n';
  const el = await mdMake({ dialect: 'extended', defaultValue: src });
  const ast = el.getAst();
  expect(ast.type).toBe('root');
  expect(ast.schemaVersion).toBe(el.astSchemaVersion);
  expect(JSON.parse(JSON.stringify(ast))).toEqual(ast);
  const types: string[] = [];
  const bad: string[] = [];
  el.walk(ast, (node) => {
    types.push(node.type);
    const p = node.position;
    if (
      !p ||
      !(p.start.line >= 1 && p.start.column >= 1 && p.start.offset >= 0) ||
      !(p.end.line >= p.start.line && p.end.offset >= p.start.offset)
    )
      bad.push(node.type);
  });
  expect(bad).toEqual([]);
  expect(types.slice(0, 4)).toEqual(['root', 'heading', 'text', 'emphasis']);
  for (const t of [
    'paragraph',
    'inlineCode',
    'link',
    'list',
    'listItem',
    'blockquote',
    'strong',
    'table',
    'tableRow',
    'tableCell',
    'code',
    'footnoteDefinition',
  ])
    expect(types, t).toContain(t);
  const slice = (n: {
    position: { start: { offset: number }; end: { offset: number } };
  }): string => src.slice(n.position.start.offset, n.position.end.offset);
  const find = (
    type: string,
  ): ReturnType<typeof el.getAst>['children'][number] => {
    let hit: unknown;
    el.walk(ast, (n) => {
      if (n.type === type && !hit) {
        hit = n;
        return 'stop';
      }
    });
    return hit as never;
  };
  expect(slice(find('heading'))).toBe('# Title *em*');
  expect(slice(find('emphasis'))).toBe('*em*');
  expect(slice(find('inlineCode'))).toBe('`code`');
  expect(slice(find('link'))).toBe('[link](https://x.y "t")');
  expect(slice(find('strong'))).toBe('**bold**');
  expect(slice(find('tableCell'))).toBe('a');
  expect(find('link').position.start).toEqual({
    line: 3,
    column: 22,
    offset: src.indexOf('[link'),
  });
  const list = find('list');
  expect(list.position.start.line).toBe(5);
  expect(list.position.end.line).toBe(6);
  expect((list.children![0] as unknown as { checked: boolean }).checked).toBe(
    true,
  );
  const visited: string[] = [];
  el.walk(ast, (n) => {
    visited.push(n.type);
    if (n.type === 'list') return 'skip';
  });
  expect(visited).toContain('list');
  expect(visited).not.toContain('listItem');
  const stopped: string[] = [];
  el.walk(ast, (n) => {
    stopped.push(n.type);
    if (n.type === 'paragraph') return 'stop';
  });
  expect(stopped.at(-1)).toBe('paragraph');
  expect(stopped).not.toContain('list');
  const parses = mdRecord(el, 'war-parse');
  el.setValue('x');
  await el.updateComplete;
  expect(parses[0]!.detail['astSchemaVersion']).toBe(el.astSchemaVersion);
  el.setValue('');
  await el.updateComplete;
  expect(el.getAst().children).toEqual([]);
  expect(el.getAst().position.start).toEqual({ line: 1, column: 1, offset: 0 });
});

test('MARK-A02-F17 blocks carry data-sourcepos on request and positions map both ways', async () => {
  const src =
    '---\ntitle: x\n---\n# Head\n\n> quoted *text*\n\n<div>raw</div>\n\nLast para\n';
  const el = await mdMake({
    dialect: 'extended',
    mode: 'preview',
    defaultValue: src,
    jumpToSource: true,
  });
  const preview = mdPreview(el);
  expect(preview.innerHTML).not.toContain('data-sourcepos');
  el.sourcePositions = true;
  await el.updateComplete;
  const pos = (sel: string): string | null =>
    preview.querySelector(sel)?.getAttribute('data-sourcepos') ?? null;
  expect(pos('h1')).toBe('4:1-4:7');
  expect(pos('blockquote')).toBe('6:1-6:16');
  expect(pos('blockquote > p')).toBe('6:3-6:16');
  expect(
    preview.querySelectorAll('[data-sourcepos]').length,
  ).toBeGreaterThanOrEqual(4);
  const h1 = preview.querySelector('h1')!;
  const range = el.previewToSource(h1)!;
  expect(range.start).toEqual({
    line: 4,
    column: 1,
    offset: src.indexOf('# Head'),
  });
  expect(range.end.offset).toBe(src.indexOf('# Head') + '# Head'.length);
  const inner = preview.querySelector('em')!;
  expect(el.previewToSource(inner)!.start.line).toBe(6);
  expect(
    el.previewToSource(preview.querySelector('blockquote > p'))!.start.column,
  ).toBe(3);
  expect(el.previewToSource(document.body)).toBeNull();
  expect(el.sourceToPreview(src.indexOf('Head'))).toBe(h1);
  expect(el.sourceToPreview(src.indexOf('text'))!.tagName).toBe('P');
  expect(el.sourceToPreview(0)).not.toBeNull();
  expect(el.sourceToPreview(src.length)!.textContent).toContain('Last para');
  const raw = el.sourceToPreview(src.indexOf('raw'))!;
  expect(raw.tagName).toBe('P');
  const activations = mdRecord(el, 'war-previewactivate');
  h1.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true, composed: true }),
  );
  expect(activations).toHaveLength(1);
  expect(
    (activations[0]!.detail['range'] as { start: { line: number } }).start.line,
  ).toBe(4);
  el.mode = 'split';
  await el.updateComplete;
  expect(el.getSelection().start).toBe(src.indexOf('# Head'));
  el.sourcePositions = false;
  await el.updateComplete;
  expect(mdPreview(el).innerHTML).not.toContain('data-sourcepos');
  const noAttr = el.previewToSource(mdPreview(el).querySelector('h1'))!;
  expect(noAttr.start.line).toBe(4);
});
