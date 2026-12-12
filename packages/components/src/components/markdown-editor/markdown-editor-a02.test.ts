import { afterEach, expect, test, vi } from 'vitest';
import { mdMake, mdPart, mdRecord, mdType } from './md-test-kit.js';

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
    defaultValue: '~~x~~\n\n| a |\n| - |\n| 1 |\n\n::: note\nhi\n:::\n',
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
  expect(el.getHtml()).toContain('data-container="note"');
  expect(changes.map((c) => c.detail['preset'])).toEqual(['gfm', 'extended']);
  expect(changes[1]!.detail['previous']).toBe('gfm');
  expect(el.dialectPresets.gfm).toHaveLength(5);
  expect(el.getDialect().extensions.tables).toBe(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  el.dialect = 'GFM' as never;
  await el.updateComplete;
  expect(el.getDialect().preset).toBe('gfm');
  expect(warn).not.toHaveBeenCalled();
  el.dialect = 'bogus' as never;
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
