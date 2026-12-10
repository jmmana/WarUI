import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  applyChunk,
  createFrameBatcher,
  normalizeMessage,
  readSource,
  type ChatMessage,
} from './chat-core.js';
import './war-chat.js';
import type { WarChat } from './war-chat.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarChat> = {}) {
  const chat = document.createElement('war-chat');
  Object.assign(chat, props);
  document.body.append(chat);
  await chat.updateComplete;
  return chat;
}
const rows = (chat: WarChat) => [
  ...chat.shadowRoot!.querySelectorAll('war-chat-message'),
];
const msg = (id: string, over: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  role: 'assistant',
  parts: [{ type: 'text', text: id }],
  status: 'complete',
  ...over,
});
const frame = () => new Promise((r) => setTimeout(r, 40));
async function* words(...w: string[]) {
  for (const x of w) yield await Promise.resolve(x);
}

describe('CHAT-A01 model', () => {
  test('F01 renders the controlled array and updates on replacement', async () => {
    const chat = await mount({ messages: [msg('a'), msg('b')] });
    expect(rows(chat)).toHaveLength(2);
    chat.messages = [msg('b')];
    await chat.updateComplete;
    expect(rows(chat)).toHaveLength(1);
    expect(chat.shadowRoot!.querySelector('[role=log]')).not.toBeNull();
  });
  test('F02 drops unknown parts and accepts a string as text', () => {
    const m = normalizeMessage({
      id: 'x',
      parts: [
        { type: 'bogus' },
        { type: 'text', text: 'ok' },
        { type: 'text' },
      ],
    })!;
    expect(m.parts).toEqual([{ type: 'text', text: 'ok' }]);
    expect(normalizeMessage({ id: 'y', parts: 'hi' })!.parts).toHaveLength(1);
    expect(normalizeMessage({ parts: [] })).toBeNull();
  });
  test('F03 status defaults to complete and invalid roles become assistant', () => {
    const m = normalizeMessage({
      id: 'z',
      role: 'nope',
      status: 'weird',
      parts: [],
    })!;
    expect(m).toMatchObject({ role: 'assistant', status: 'complete' });
  });
  test('F04 layout reaches every message and role is reflected', async () => {
    const chat = await mount({
      layout: 'bubble',
      messages: [msg('u', { role: 'user' })],
    });
    const row = rows(chat)[0]!;
    await row.updateComplete;
    expect(row.getAttribute('layout')).toBe('bubble');
    expect(row.getAttribute('role-kind')).toBe('user');
  });
});

describe('CHAT-A02 waiting and arrival', () => {
  test('F01 pending message shows the three-dot indicator, finished does not', async () => {
    const chat = await mount();
    const id = chat.beginMessage();
    await chat.updateComplete;
    const row = rows(chat)[0]!;
    await row.updateComplete;
    const dots = row.shadowRoot!.querySelector('war-chat-typing-indicator')!;
    await dots.updateComplete;
    expect(dots.shadowRoot!.querySelectorAll('[part=dot]')).toHaveLength(3);
    expect(
      dots
        .shadowRoot!.querySelector('[role=status]')!
        .getAttribute('aria-label'),
    ).toBe('Assistant is typing');
    chat.appendDelta(id, 'Hi');
    chat.flush();
    await chat.updateComplete;
    await row.updateComplete;
    expect(
      row.shadowRoot!.querySelector('war-chat-typing-indicator'),
    ).toBeNull();
  });
  test('F01 motion none and reduced resolve without animation names', async () => {
    const chat = await mount({ motion: 'none' });
    chat.beginMessage();
    await chat.updateComplete;
    const row = rows(chat)[0]!;
    await row.updateComplete;
    expect(row.getAttribute('data-motion')).toBe('none');
    chat.motion = 'reduced';
    await chat.updateComplete;
    await row.updateComplete;
    expect(row.getAttribute('data-motion')).toBe('reduced');
  });
  test('F03 thinking shows a label and counts elapsed seconds', async () => {
    vi.useFakeTimers();
    try {
      const chat = await mount({ waiting: 'thinking' });
      chat.beginMessage();
      await chat.updateComplete;
      const row = rows(chat)[0]!;
      await row.updateComplete;
      expect(
        row.shadowRoot!.querySelector('[part=thinking]')!.textContent,
      ).toContain('Thinking');
      vi.advanceTimersByTime(3100);
      await row.updateComplete;
      expect(
        row.shadowRoot!.querySelector('[part=thinking]')!.textContent,
      ).toContain('3 s');
    } finally {
      vi.useRealTimers();
    }
  });
  test('F05 only messages added after the first render enter', async () => {
    const chat = await mount({ messages: [msg('old')] });
    expect(rows(chat)[0]!.hasAttribute('entering')).toBe(false);
    chat.messages = [msg('old'), msg('new')];
    await chat.updateComplete;
    const [oldRow, newRow] = rows(chat);
    expect(oldRow!.hasAttribute('entering')).toBe(false);
    expect(newRow!.hasAttribute('entering')).toBe(true);
  });
  test('F06 streamed text is split into revealed chunks, history is not', async () => {
    const chat = await mount({
      reveal: 'fade',
      motion: 'full',
      markdown: 'none',
    });
    const id = chat.beginMessage();
    chat.appendDelta(id, 'Hello');
    chat.flush();
    await chat.updateComplete;
    const row = rows(chat)[0]!;
    await row.updateComplete;
    chat.appendDelta(id, ' world');
    chat.flush();
    await chat.updateComplete;
    await row.updateComplete;
    const spans = row.shadowRoot!.querySelectorAll('[part=content] span');
    expect(spans).toHaveLength(2);
    expect(spans[1]!.className).toBe('reveal-fade');
    expect(spans[0]!.textContent).toBe('Hello');
  });
});

describe('CHAT-A03 streaming', () => {
  test('F01 begin, append, end drive status and events', async () => {
    const chat = await mount();
    const events: string[] = [];
    chat.addEventListener('war-chat-stream-start', () => events.push('start'));
    chat.addEventListener('war-chat-stream-end', (e) =>
      events.push(
        `end:${(e as CustomEvent<{ status: string }>).detail.status}`,
      ),
    );
    const id = chat.beginMessage();
    expect(chat.messages[0]!.status).toBe('pending');
    chat.appendDelta(id, 'a');
    chat.appendDelta(id, 'b');
    expect(chat.messages[0]!.status).toBe('streaming');
    chat.endMessage(id);
    expect(chat.messages[0]).toMatchObject({
      status: 'complete',
      parts: [{ type: 'text', text: 'ab' }],
    });
    expect(events).toEqual(['start', 'end:complete']);
    chat.appendDelta(id, 'late');
    chat.appendDelta('nope', 'x');
    chat.flush();
    expect(chat.messages[0]!.parts).toEqual([{ type: 'text', text: 'ab' }]);
  });
  test('F02 AsyncIterable and ReadableStream (split UTF-8) give the same message', async () => {
    const chat = await mount();
    const a = await chat.streamFrom(words('Ho', 'la'));
    const bytes = new TextEncoder().encode('Ho£a');
    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(bytes.slice(0, 3));
        c.enqueue(bytes.slice(3));
        c.close();
      },
    });
    const b = await chat.streamFrom(stream);
    expect(a.parts).toEqual([{ type: 'text', text: 'Hola' }]);
    expect(b.parts).toEqual([{ type: 'text', text: 'Ho£a' }]);
    const values: unknown[] = [];
    for await (const v of readSource(words('x'))) values.push(v);
    expect(values).toEqual(['x']);
  });
  test('F02 a throwing source sets error and rejects with the original error', async () => {
    const chat = await mount();
    const boom = new Error('boom');
    async function* bad() {
      yield await Promise.resolve('part');
      throw boom;
    }
    await expect(chat.streamFrom(bad())).rejects.toBe(boom);
    expect(chat.messages[0]).toMatchObject({ status: 'error', error: 'boom' });
  });
  test('F03 typed chunks build reasoning, tools, sources and finish', () => {
    let m: ChatMessage = msg('t', { parts: [], status: 'pending' });
    for (const c of [
      { type: 'reasoning-delta', text: 'hmm' },
      { type: 'reasoning-end' },
      { type: 'tool-call', id: '1', name: 'search' },
      { type: 'tool-result', id: '1', output: 42 },
      { type: 'text-delta', text: 'Answer' },
      { type: 'source', url: 'https://example.com' },
      { type: 'finish' },
    ] as const)
      m = applyChunk(m, c);
    expect(m.status).toBe('complete');
    expect(m.parts.map((p) => p.type)).toEqual([
      'reasoning',
      'tool',
      'text',
      'source',
    ]);
    expect(m.parts[0]).toMatchObject({ done: true });
    expect(m.parts[1]).toMatchObject({ state: 'done', output: 42 });
    expect(applyChunk(m, { type: 'text-delta', text: 'x' })).toBe(m);
  });
  test('F04 many appends in one frame cause one render', async () => {
    const chat = await mount();
    const id = chat.beginMessage();
    for (let i = 0; i < 1000; i++) chat.appendDelta(id, 'x');
    expect(chat.messages[0]!.parts).toHaveLength(0);
    await frame();
    expect(chat.messages[0]!.parts).toEqual([
      { type: 'text', text: 'x'.repeat(1000) },
    ]);
    const flush = vi.fn();
    const queue: (() => void)[] = [];
    const b = createFrameBatcher(flush, (r) => queue.push(r));
    b.push('a', '1');
    b.push('a', '2');
    expect(queue).toHaveLength(1);
    queue[0]!();
    expect(flush).toHaveBeenCalledWith('a', '12');
  });
  test('F05 stop aborts the source, keeps partial text and can be cancelled', async () => {
    const chat = await mount();
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    async function* slow() {
      yield 'partial';
      await gate;
      yield 'never';
    }
    const promise = chat.streamFrom(slow());
    await frame();
    chat.addEventListener('war-chat-stop', (e) => e.preventDefault(), {
      once: true,
    });
    chat.stop();
    expect(chat.generating).toBe(true);
    chat.stop();
    release();
    const final = await promise;
    expect(final.status).toBe('stopped');
    expect(final.parts).toEqual([{ type: 'text', text: 'partial' }]);
  });
  test('F06 error message shows the reason and a retry button that emits war-chat-retry', async () => {
    const chat = await mount({
      messages: [msg('e', { status: 'error', error: 'Rate limited' })],
    });
    const row = rows(chat)[0]!;
    await row.updateComplete;
    const seen = vi.fn();
    chat.addEventListener(
      'war-chat-retry',
      (e) => void seen((e as CustomEvent<unknown>).detail),
    );
    expect(
      row.shadowRoot!.querySelector('[role=alert]')!.textContent,
    ).toContain('Rate limited');
    (
      row.shadowRoot!.querySelector('[part=retry]') as HTMLButtonElement
    ).click();
    expect(seen).toHaveBeenCalledTimes(1);
    expect(seen).toHaveBeenCalledWith({ id: 'e' });
  });
});
