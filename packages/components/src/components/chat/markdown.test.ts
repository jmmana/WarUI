import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  checkImage,
  parseInline,
  parseMarkdown,
  safeLink,
} from './markdown-core.js';
import './war-chat-markdown.js';
import type { WarChatMarkdown } from './war-chat-markdown.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarChatMarkdown> = {}) {
  const el = document.createElement('war-chat-markdown');
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarChatMarkdown, sel: string) =>
  el.shadowRoot!.querySelector(sel);
const all = (el: WarChatMarkdown, sel: string) => [
  ...el.shadowRoot!.querySelectorAll(sel),
];

describe('CHAT-A04-F01 safe markdown', () => {
  test('renders the common blocks', async () => {
    const el = await mount({
      source:
        '# T\n\n*a* **b** ~~c~~ `d`\n\n> quote\n\n- [x] done\n- [ ] todo\n\n1. one\n2. two\n\n---\n\n| a | b |\n|---|:-:|\n| 1 | 2 |',
    });
    expect(q(el, 'h3')!.textContent).toBe('T');
    for (const s of [
      'em',
      'strong',
      'del',
      'p code',
      'blockquote',
      'ul',
      'ol',
      'hr',
      'table',
      'input[type=checkbox]',
    ])
      expect(q(el, s), s).not.toBeNull();
    expect(
      all(el, 'input[type=checkbox]').map(
        (i) => (i as HTMLInputElement).checked,
      ),
    ).toEqual([true, false]);
    expect(all(el, 'td')).toHaveLength(2);
  });
  test('raw HTML is shown as text and never becomes elements', async () => {
    const el = await mount({
      source:
        '<img src=x onerror=alert(1)> <script>alert(1)</script>\n\n<b>bold</b>',
    });
    expect(q(el, 'script')).toBeNull();
    expect(q(el, 'img')).toBeNull();
    expect(q(el, 'b')).toBeNull();
    expect(el.shadowRoot!.textContent).toContain('<script>alert(1)</script>');
  });
  test('deep nesting and very long input do not throw', () => {
    const nested = Array.from(
      { length: 20 },
      (_, i) => `${'  '.repeat(i)}- level ${i}`,
    ).join('\n');
    expect(() => parseMarkdown(nested)).not.toThrow();
    expect(() => parseMarkdown('line\n'.repeat(5000))).not.toThrow();
  });
  test('renderMarkdown replaces the built-in renderer', async () => {
    const el = await mount({
      source: 'x',
      renderMarkdown: (s) => `custom:${s}`,
    });
    expect(q(el, '[part=content]')!.textContent).toContain('custom:x');
  });
});

describe('CHAT-A04-F02 streaming prefixes', () => {
  const corpus = [
    '# Title\n\nSome **bold** and *italic* with `code` and [a link](https://example.com).',
    '```js\nconst a = `x`;\n```\n\nAfter.',
    '| a | b |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |',
    '- one\n  - two\n    - three\n\n1. a\n2. b',
    '2 * 3 * 4 and snake_case_name and ~~gone~~ ![alt](https://x.test/a.png)',
  ];
  test('every prefix of every document parses in streaming mode', () => {
    for (const doc of corpus)
      for (let n = 0; n <= doc.length; n++)
        expect(() =>
          parseMarkdown(doc.slice(0, n), { streaming: true }),
        ).not.toThrow();
  });
  test('unclosed constructs render closed', () => {
    const strong = parseInline('a **bold', { streaming: true });
    expect(strong[1]).toMatchObject({ t: 'strong' });
    expect(parseInline('a *it', { streaming: true })[1]).toMatchObject({
      t: 'em',
    });
    expect(parseInline('a ~~x', { streaming: true })[1]).toMatchObject({
      t: 'del',
    });
    expect(parseInline('a `co', { streaming: true })[1]).toMatchObject({
      t: 'code',
      text: 'co',
    });
    expect(parseMarkdown('```js\nlet a', { streaming: true })[0]).toMatchObject(
      { t: 'code', closed: false, text: 'let a' },
    );
  });
  test('incomplete link follows incompleteLinkMode, and not-streaming text stays literal', () => {
    expect(parseInline('see [docs](https://exa', { streaming: true })).toEqual([
      { t: 'text', text: 'see ' },
      { t: 'text', text: 'docs' },
    ]);
    const disabled = parseInline('[docs](https://exa', {
      streaming: true,
      incompleteLinkMode: 'disabled-link',
    });
    expect(disabled[0]).toMatchObject({ t: 'link', disabled: true });
    expect(parseInline('a **bold')[0]).toEqual({ t: 'text', text: 'a **bold' });
  });
  test('a table appears as soon as its delimiter row is complete, not before', () => {
    expect(parseMarkdown('| a | b |', { streaming: true })[0]!.t).toBe(
      'paragraph',
    );
    expect(
      parseMarkdown('| a | b |\n|---|---|', { streaming: true })[0]!.t,
    ).toBe('table');
  });
  test('lone asterisks used as multiplication stay literal', () => {
    expect(parseInline('2 * 3 * 4', { streaming: true })).toEqual([
      { t: 'text', text: '2 * 3 * 4' },
    ]);
  });
  test('the final streaming render equals the one-shot render', () => {
    for (const doc of corpus)
      expect(parseMarkdown(doc, { streaming: true })).toEqual(
        parseMarkdown(doc),
      );
  });
});

describe('CHAT-A04-F04 code blocks', () => {
  test('header shows the language and the copy button carries the exact code', async () => {
    const code = 'a `b` \t c\n\n  indented';
    const el = await mount({ source: '```py\n' + code + '\n```' });
    expect(q(el, '[part=code-header]')!.textContent).toContain('py');
    expect(
      (q(el, 'war-copy-button') as unknown as { value: string }).value,
    ).toBe(code);
    expect(q(el, 'pre code')!.textContent).toBe(code);
  });
  test('blocks without a language show a neutral header; streaming blocks copy what arrived', async () => {
    const el = await mount({ source: '```\nlet a', streaming: true });
    expect(q(el, '[part=code-header]')!.textContent).toContain('code');
    expect(
      (q(el, 'war-copy-button') as unknown as { value: string }).value,
    ).toBe('let a');
  });
  test('war-chat-code-copy is emitted when the copy succeeds', async () => {
    const el = await mount({ source: '```js\nx\n```' });
    const seen = vi.fn();
    el.addEventListener('war-chat-code-copy', (e) => {
      seen((e as CustomEvent<unknown>).detail);
    });
    q(el, 'war-copy-button')!.dispatchEvent(
      new CustomEvent('war-copy-success', { bubbles: true }),
    );
    expect(seen).toHaveBeenCalledWith({ text: 'x', language: 'js' });
  });
});

describe('CHAT-A04-F09 links', () => {
  const hostile = [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    ' java\tscript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    '\u0000javascript:alert(1)',
    `${'&' + '#'}106;avascript:alert(1)`,
    'javascript&colon;alert(1)',
  ];
  test.each(hostile)('%j never becomes an anchor target', (url) => {
    expect(safeLink(url)).toBeNull();
    expect(
      safeLink(url, { linkBase: 'https://example.com/' })?.startsWith(
        'javascript',
      ),
    ).not.toBe(true);
  });
  test('allowed protocols pass, relative URLs need linkBase', () => {
    expect(safeLink('https://example.com/a')).toBe('https://example.com/a');
    expect(safeLink('mailto:a@b.co')).toBe('mailto:a@b.co');
    expect(safeLink('/docs')).toBeNull();
    expect(safeLink('/docs', { linkBase: 'https://example.com/' })).toBe(
      'https://example.com/docs',
    );
  });
  test('links render safely and war-chat-link-click is cancelable', async () => {
    const el = await mount({
      source: '[ok](https://example.com) [bad](javascript:alert(1))',
    });
    const anchors = all(el, 'a');
    expect(anchors).toHaveLength(1);
    expect(anchors[0]!.getAttribute('rel')).toContain('noopener');
    const blocked = vi.fn();
    el.addEventListener('war-chat-content-blocked', blocked);
    el.addEventListener('war-chat-link-click', (e) => e.preventDefault());
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    anchors[0]!.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    el.source = '[bad](javascript:alert(1))';
    await el.updateComplete;
    expect(all(el, 'a')).toHaveLength(0);
    expect(blocked).toHaveBeenCalled();
  });
});

describe('CHAT-A04-F10 content policy', () => {
  test('remote images are blocked by default and offer a load button', async () => {
    const el = await mount({
      source: '![cat](https://evil.test/p.png?q=secret)',
    });
    const blocked = vi.fn();
    el.addEventListener('war-chat-content-blocked', blocked);
    el.source = '![cat](https://evil.test/p.png?q=secret) ';
    await el.updateComplete;
    expect(q(el, 'img')).toBeNull();
    expect(q(el, '[part=blocked-image]')!.textContent).toContain('cat');
    (q(el, '[part=blocked-image] button') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(q(el, 'img')).not.toBeNull();
  });
  test('allowed origins, data images opt-in and urlTransform', async () => {
    expect(
      checkImage('https://cdn.test/a.png', {
        allowedImageOrigins: ['https://cdn.test'],
      }),
    ).toMatchObject({ ok: true });
    expect(
      checkImage('https://other.test/a.png', {
        allowedImageOrigins: ['https://cdn.test'],
      }),
    ).toMatchObject({ ok: false });
    expect(checkImage('data:image/png;base64,AAAA')).toMatchObject({
      ok: false,
      reason: 'data',
    });
    expect(
      checkImage('data:image/png;base64,AAAA', { allowDataImages: true }),
    ).toMatchObject({ ok: true });
    expect(
      checkImage('data:image/svg+xml,<svg/>', { allowDataImages: true }),
    ).toMatchObject({ ok: false });
    const el = await mount({
      source: '[x](https://a.test) ![i](https://a.test/i.png)',
      urlTransform: (url, kind) => (kind === 'link' ? null : url),
      allowedImageOrigins: ['*'],
    });
    expect(all(el, 'a')).toHaveLength(0);
    expect(q(el, 'img')).not.toBeNull();
  });
  test('the element sets no inline style attributes', async () => {
    const el = await mount({
      source: '# a\n\n```js\nx\n```\n\n| a |\n|---|\n| 1 |',
    });
    expect(el.shadowRoot!.querySelector('[style]')).toBeNull();
  });
});
