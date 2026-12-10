import { afterEach, describe, expect, test, vi } from 'vitest';
import { parseMarkdown } from '../markdown-core.js';
import '../war-chat.js';
import { corpus } from './corpus.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const dangerousTags = [
  'script',
  'iframe',
  'object',
  'embed',
  'style',
  'link',
  'meta',
  'base',
  'form',
  'svg',
  'math',
  'video',
  'audio',
  'input:not([type=checkbox])',
  'textarea',
  'select',
  'img',
];

function everyElement(root: ParentNode): Element[] {
  const out: Element[] = [];
  const visit = (node: ParentNode) => {
    for (const el of node.querySelectorAll('*')) {
      out.push(el);
      if (el.shadowRoot) visit(el.shadowRoot);
    }
  };
  visit(root);
  return out;
}

function networkSpies() {
  const calls: string[] = [];
  const record =
    (name: string) =>
    (...args: unknown[]) => {
      calls.push(`${name}:${String(args[0])}`);
      return undefined;
    };
  vi.stubGlobal('fetch', record('fetch'));
  if (typeof XMLHttpRequest !== 'undefined')
    vi.spyOn(XMLHttpRequest.prototype, 'open').mockImplementation(
      record('xhr'),
    );
  if (typeof navigator.sendBeacon === 'function')
    vi.spyOn(navigator, 'sendBeacon').mockImplementation(
      record('beacon') as never,
    );
  if (typeof WebSocket !== 'undefined')
    vi.stubGlobal('WebSocket', function WS(url: string) {
      calls.push(`ws:${url}`);
    });
  return calls;
}

async function render(texts: string[], role: 'assistant' | 'user') {
  const chat = document.createElement('war-chat');
  chat.messages = texts.map((text, i) => ({
    id: `m${i}`,
    role,
    status: 'complete' as const,
    parts: [{ type: 'text' as const, text }],
  }));
  document.body.append(chat);
  await chat.updateComplete;
  for (let i = 0; i < 3; i++) {
    for (const el of everyElement(document.body)) {
      const u = (el as { updateComplete?: Promise<unknown> }).updateComplete;
      if (u) await u;
    }
  }
  return chat;
}

describe('CHAT-A13-F08 security corpus', () => {
  test('the corpus has at least 200 payloads', () => {
    expect(corpus.length).toBeGreaterThanOrEqual(200);
  });

  test('no payload creates dangerous elements, event handlers, hostile links or network requests', async () => {
    const calls = networkSpies();
    const chat = await render(corpus, 'assistant');
    const elements = everyElement(chat);
    for (const tag of dangerousTags)
      expect(
        elements.filter((e) => e.matches(tag)).map((e) => e.localName),
        tag,
      ).toEqual([]);
    for (const el of elements) {
      for (const attr of el.getAttributeNames()) {
        expect(attr.startsWith('on'), `${el.localName}[${attr}]`).toBe(false);
        expect(attr, el.localName).not.toBe('style');
        expect(attr, el.localName).not.toBe('srcdoc');
      }
      const href = el.getAttribute('href');
      if (href !== null)
        expect(
          /^(https?:|mailto:|tel:)/i.test(href),
          `${el.localName} href=${href}`,
        ).toBe(true);
    }
    expect(calls).toEqual([]);
  });

  test('user messages render as plain text, so nothing in the corpus is interpreted', async () => {
    const chat = await render(corpus.slice(0, 80), 'user');
    const elements = everyElement(chat);
    for (const tag of [...dangerousTags, 'a'])
      expect(
        elements.filter((e) => e.matches(tag)),
        tag,
      ).toEqual([]);
  });

  test('remote images stay blocked by default and report it', async () => {
    const chat = document.createElement('war-chat');
    const blocked = vi.fn();
    chat.addEventListener('war-chat-content-blocked', blocked);
    chat.messages = [
      {
        id: 'a',
        role: 'assistant',
        status: 'complete',
        parts: [
          { type: 'text', text: '![x](https://evil.test/p.png?q=SECRET)' },
        ],
      },
    ];
    document.body.append(chat);
    for (let i = 0; i < 4; i++)
      for (const el of everyElement(document.body))
        await (el as { updateComplete?: Promise<unknown> }).updateComplete;
    expect(everyElement(chat).filter((e) => e.localName === 'img')).toEqual([]);
    expect(blocked).toHaveBeenCalled();
  });

  test('default settings make no request at all, even for a full conversation', async () => {
    const calls = networkSpies();
    const chat = await render(
      [
        'Hello **world** [link](https://example.com) ![i](https://example.com/i.png)',
        'x [1]',
      ],
      'assistant',
    );
    const id = chat.beginMessage();
    await chat.streamFrom(
      (async function* () {
        yield await Promise.resolve('streamed');
      })(),
      { messageId: id },
    );
    expect(calls).toEqual([]);
  });
});

describe('CHAT-A13-F08 parser resource limits', () => {
  const FIVE_MB = 5 * 1024 * 1024;
  const budgetMs = 8000;
  const inputs: [string, string][] = [
    ['plain text', 'a'.repeat(FIVE_MB)],
    ['asterisks', '*'.repeat(FIVE_MB)],
    ['open emphasis', 'a **b '.repeat(FIVE_MB / 6)],
    ['open brackets', '[a]('.repeat(FIVE_MB / 4)],
    ['backticks', '`'.repeat(FIVE_MB)],
    ['many lines', 'line\n'.repeat(FIVE_MB / 5)],
    ['deep quotes', '> '.repeat(100_000) + 'x'],
    [
      'deep lists',
      Array.from({ length: 3000 }, (_, i) => `${' '.repeat(i % 60)}- x`).join(
        '\n',
      ),
    ],
  ];
  test.each(inputs)(
    '%s of 5 MB parses within the documented budget',
    (_name, text) => {
      const start = performance.now();
      parseMarkdown(text, { streaming: true });
      expect(performance.now() - start).toBeLessThan(budgetMs);
    },
    30_000,
  );
});
