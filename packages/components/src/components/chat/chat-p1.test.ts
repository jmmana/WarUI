import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  fromAnthropicStream,
  fromOpenAIStream,
  fromSSE,
  fromAIStream,
} from './adapters.js';
import { dayKey, type ChatMessage } from './chat-core.js';
import { parseMarkdown, tableToText } from './markdown-core.js';
import './war-chat.js';
import './war-chat-composer.js';
import type { WarChat } from './war-chat.js';

afterEach(() => document.body.replaceChildren());

const msg = (id: string, over: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  role: 'assistant',
  parts: [{ type: 'text', text: id }],
  status: 'complete',
  createdAt: Date.now(),
  ...over,
});

async function mount(props: Partial<WarChat> = {}) {
  const chat = document.createElement('war-chat');
  Object.assign(chat, props);
  document.body.append(chat);
  await chat.updateComplete;
  for (const row of chat.shadowRoot!.querySelectorAll('war-chat-message'))
    await row.updateComplete;
  return chat;
}
const q = (chat: WarChat, sel: string) =>
  chat
    .shadowRoot!.querySelector('war-chat-message')!
    .shadowRoot!.querySelector(sel);
const stream = (...parts: string[]) =>
  (async function* () {
    await Promise.resolve();
    for (const p of parts) yield p;
  })();
const collect = async <T>(it: AsyncIterable<T>) => {
  const out: T[] = [];
  for await (const x of it) out.push(x);
  return out;
};

describe('A01 P1', () => {
  test('F05 avatar and name', async () => {
    const chat = await mount({
      messages: [msg('a')],
      showAvatar: 'assistant',
      showName: true,
    });
    await chat.updateComplete;
    const m = chat.shadowRoot!.querySelector('war-chat-message')!;
    await (m as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
    expect(q(chat, 'war-avatar')).toBeTruthy();
    expect(q(chat, '[part=author]')).toBeTruthy();
  });
  test('F06 time and date separators', async () => {
    const old = Date.now() - 3 * 86_400_000;
    const chat = await mount({
      messages: [msg('a', { createdAt: old }), msg('b')],
      showTime: 'always',
      dateSeparators: true,
      formatTime: () => 'T',
    });
    expect(
      chat.shadowRoot!.querySelectorAll('[part=date-separator]'),
    ).toHaveLength(2);
    expect(q(chat, 'time')!.textContent).toBe('T');
    expect(dayKey(old)).not.toBe(dayKey(Date.now()));
  });
  test('F10 imperative API, frozen snapshot, controlled mode', async () => {
    const chat = await mount();
    const seen = vi.fn();
    chat.addEventListener('war-chat-messages-change', seen);
    const id = chat.addMessage({
      role: 'user',
      parts: [{ type: 'text', text: 'hi' }],
    });
    expect(chat.messages).toHaveLength(1);
    expect(Object.isFrozen(chat.getMessages()[0])).toBe(true);
    chat.updateMessage(id, { parts: [{ type: 'text', text: 'yo' }] });
    chat.removeMessage(id);
    expect(chat.messages).toHaveLength(0);
    expect(seen).toHaveBeenCalledTimes(3);
    chat.controlled = true;
    chat.addMessage({ role: 'user' });
    expect(chat.messages).toHaveLength(0);
    expect(seen).toHaveBeenCalledTimes(4);
  });
});

describe('A02 and A03 P1', () => {
  test('F02 indicator variant, F09 skeleton', async () => {
    const chat = await mount({
      messages: [msg('p', { status: 'pending', parts: [] })],
      indicator: 'ring',
    });
    expect(q(chat, 'war-chat-typing-indicator')!.getAttribute('variant')).toBe(
      'ring',
    );
    chat.waiting = 'skeleton';
    await chat.updateComplete;
    await new Promise((r) => setTimeout(r));
    expect(q(chat, 'war-skeleton')).toBeTruthy();
  });
  test('F07 caret while streaming', async () => {
    const chat = await mount({
      caret: true,
      messages: [msg('s', { status: 'streaming' })],
    });
    expect(q(chat, '[part=caret]')).toBeTruthy();
  });
  test('F07 continue after length cut', async () => {
    const chat = await mount({
      messages: [msg('c', { finishReason: 'length' })],
    });
    const onContinue = vi.fn();
    chat.addEventListener('war-chat-continue', onContinue);
    (q(chat, '[part=continue]') as HTMLElement).click();
    expect(onContinue).toHaveBeenCalledOnce();
    expect(chat.continueMessage('c')).toBe(true);
    chat.appendDelta('c', '+more');
    chat.flush();
    expect(JSON.stringify(chat.messages[0]!.parts)).toContain('+more');
  });
  test('F09 adapters', async () => {
    const sse = await collect(
      fromSSE(stream('data: a\n\n', 'event: x\ndata: b\n\n')),
    );
    expect(sse.map((e) => e.data)).toEqual(['a', 'b']);
    const oa = await collect(
      fromOpenAIStream(
        stream(
          'data: {"choices":[{"delta":{"content":"Hi"}}]}\n\ndata: [DONE]\n\n',
        ),
      ),
    );
    expect(oa[0]).toMatchObject({ type: 'text-delta', text: 'Hi' });
    const an = await collect(
      fromAnthropicStream(
        stream(
          'event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Yo"}}\n\n',
        ),
      ),
    );
    expect(an[0]).toMatchObject({ type: 'text-delta', text: 'Yo' });
    const bad = await collect(fromOpenAIStream(stream('data: {oops\n\n')));
    expect(bad[0]!.type).toBe('error');
    expect(typeof fromAIStream).toBe('function');
  });
});

describe('A04 A05 P1', () => {
  test('F07 table to text', () => {
    const t = parseMarkdown('| a |\n|---|\n| b,c |').find(
      (x) => x.t === 'table',
    ) as never;
    expect(tableToText(t, 'csv')).toBe('a\r\n"b,c"');
    expect(tableToText(t, 'tsv')).toBe('a\nb,c');
    expect(tableToText(t, 'markdown')).toContain('| a |');
  });
  test('F04 insertText and draft key', async () => {
    const c = document.createElement('war-chat-composer');
    c.draftKey = 'k';
    c.value = 'ab';
    document.body.append(c);
    await c.updateComplete;
    c.insertText('X');
    expect(c.value).toBe('abX');
    expect(sessionStorage.getItem('war-chat-draft:k')).toBe('abX');
  });
  test('F11 readonly hides composer, blocks send', async () => {
    const chat = await mount({ readonly: true });
    const c = document.createElement('war-chat-composer');
    c.slot = 'composer';
    c.value = 'x';
    chat.append(c);
    chat.requestUpdate();
    await chat.updateComplete;
    expect(c.hasAttribute('hidden')).toBe(true);
    expect(c.canSend).toBe(false);
  });
});

describe('A06 to A12 P1', () => {
  test('A06 F07 custom actions fire war-chat-action', async () => {
    const chat = await mount({
      messages: [msg('a')],
      customActions: [
        { id: 'pin', label: 'Pin' },
        { id: 'rep', label: 'Report', placement: 'menu' },
      ],
    });
    const fired = vi.fn();
    chat.addEventListener('war-chat-action', (e) => {
      fired((e as CustomEvent<{ actionId: string }>).detail.actionId);
    });
    (q(chat, '[part=action-custom]') as HTMLElement).click();
    (q(chat, '[part=action-menu] button') as HTMLElement).click();
    expect(fired.mock.calls.flat()).toEqual(['pin', 'rep']);
  });
  test('A07 F04 tool approval emits and resolves', async () => {
    const chat = await mount({
      messages: [
        msg('t', {
          parts: [
            {
              type: 'tool',
              id: 'c1',
              name: 'del',
              state: 'approval-requested',
              input: { x: 1 },
            },
          ],
        }),
      ],
    });
    const ev = vi.fn();
    chat.addEventListener('war-chat-tool-approve', (e) => {
      ev((e as CustomEvent<unknown>).detail);
    });
    (q(chat, '[part=approve]') as HTMLElement).click();
    expect(ev.mock.calls[0]![0]).toMatchObject({
      messageId: 't',
      toolCallId: 'c1',
      remember: false,
    });
    await new Promise((r) => setTimeout(r));
    expect(JSON.stringify(chat.messages[0]!.parts)).toContain(
      '"approved":true',
    );
  });
  test('A08 F08 follow-ups emit a suggestion', async () => {
    const chat = await mount({
      messages: [msg('a', { followUps: ['More?'] })],
    });
    const ev = vi.fn();
    chat.addEventListener('war-chat-suggestion-select', (e) => {
      ev((e as CustomEvent<unknown>).detail);
    });
    (q(chat, '[part=follow-up]') as HTMLElement).click();
    expect(ev).toHaveBeenCalledWith({ text: 'More?', source: 'follow-up' });
  });
  test('A10 F03 chips fill the composer', async () => {
    const chat = await mount({
      suggestions: [{ label: 'Hi', prompt: 'Hello there' }],
    });
    const c = document.createElement('war-chat-composer');
    c.slot = 'composer';
    chat.append(c);
    await chat.updateComplete;
    (
      chat.shadowRoot!.querySelector('[part=suggestion]') as HTMLElement
    ).click();
    expect(c.value).toBe('Hello there');
  });
  test('A10 F05 header, footer, disclaimer; A12 F04 density', async () => {
    const chat = await mount({
      heading: 'Title',
      disclaimer: 'AI can err',
      density: 'compact',
    });
    expect(chat.shadowRoot!.querySelector('[part=heading]')!.textContent).toBe(
      'Title',
    );
    expect(
      chat.shadowRoot!.querySelector('[part=disclaimer]')!.textContent,
    ).toContain('AI can err');
    expect(chat.getAttribute('density')).toBe('compact');
  });
  test('A11 F04 arrow keys move between messages', async () => {
    const chat = await mount({ messages: [msg('a'), msg('b')] });
    chat.focusMessage(0);
    const first = chat.shadowRoot!.querySelectorAll('war-chat-message')[0]!;
    expect(chat.shadowRoot!.activeElement).toBe(first);
    first.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        composed: true,
      }),
    );
    expect(chat.shadowRoot!.activeElement).toBe(
      chat.shadowRoot!.querySelectorAll('war-chat-message')[1],
    );
  });
});
