import { afterEach, describe, expect, test, vi } from 'vitest';
import './message-tools.js';
import {
  editAndTruncate,
  exportConversation,
  nextFeedback,
  quoteText,
  speechChunks,
  stepVersion,
} from './core.js';
import type { ChatMessage } from '../chat-core.js';

afterEach(() => document.body.replaceChildren());

const msgs: ChatMessage[] = [
  { id: 'u', role: 'user', status: 'complete', parts: [{ type: 'text', text: 'Hi' }] },
  {
    id: 'a',
    role: 'assistant',
    status: 'complete',
    parts: [
      { type: 'reasoning', text: 'secret' },
      { type: 'text', text: 'Hello <b>' },
    ],
  },
];

async function mount<T extends HTMLElement>(tag: string, props: Record<string, unknown> = {}) {
  const el = document.createElement(tag) as T & { updateComplete: Promise<boolean> };
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe('A06-F04 edit', () => {
  test('edit truncates after the edited message', () => {
    const out = editAndTruncate(msgs, 'u', 'New');
    expect(out).toHaveLength(1);
    expect(out[0]!.parts[0]).toEqual({ type: 'text', text: 'New' });
  });
  test('Enter submits, Escape cancels, empty cannot submit', async () => {
    const el = await mount('war-chat-edit', { value: 'x', messageId: 'u' });
    const submit = vi.fn();
    const cancel = vi.fn();
    el.addEventListener('war-chat-edit-submit', submit);
    el.addEventListener('war-chat-edit-cancel', cancel);
    const ta = el.shadowRoot!.querySelector('textarea')!;
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(submit).toHaveBeenCalledTimes(1);
    expect((submit.mock.calls[0]![0] as CustomEvent).detail).toEqual({ id: 'u', text: 'x' });
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(cancel).toHaveBeenCalledTimes(1);
    (el as unknown as { value: string }).value = '  ';
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(submit).toHaveBeenCalledTimes(1);
  });
});

describe('A06-F05 feedback', () => {
  test('toggle clears the active rating', () => {
    expect(nextFeedback(null, 'up')).toBe('up');
    expect(nextFeedback('up', 'up')).toBeNull();
    expect(nextFeedback('up', 'down')).toBe('down');
  });
  test('thumbs down asks for a reason then reports it', async () => {
    const el = await mount('war-chat-feedback', { messageId: 'a', askReason: true });
    const seen: unknown[] = [];
    el.addEventListener('war-chat-feedback', (e) => seen.push((e as CustomEvent).detail));
    el.shadowRoot!.querySelector<HTMLElement>('[part=down]')!.click();
    expect(seen).toHaveLength(0);
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    el.shadowRoot!.querySelector<HTMLElement>('[part=reason] button')!.click();
    expect(seen[0]).toMatchObject({ id: 'a', value: 'down', reason: 'inaccurate' });
  });
  test('buttons expose aria-pressed', async () => {
    const el = await mount('war-chat-feedback');
    el.shadowRoot!.querySelector<HTMLElement>('[part=up]')!.click();
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect(el.shadowRoot!.querySelector('[part=up]')!.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('A06-F06 branch picker', () => {
  test('steps without wrapping', () => {
    expect(stepVersion(0, 3, -1)).toBe(0);
    expect(stepVersion(2, 3, 1)).toBe(2);
    expect(stepVersion(1, 3, 1)).toBe(2);
  });
  test('renders nothing for one version and fires on change', async () => {
    const el = await mount('war-chat-branch-picker', { count: 1 });
    expect(el.shadowRoot!.querySelector('button')).toBeNull();
    (el as unknown as { count: number }).count = 3;
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    const on = vi.fn();
    el.addEventListener('war-chat-branch', on);
    el.shadowRoot!.querySelector<HTMLElement>('[part=next]')!.click();
    expect((on.mock.calls[0]![0] as CustomEvent).detail).toEqual({ index: 1, count: 3 });
  });
});

describe('A06-F08 read aloud', () => {
  test('chunks sentences and skips code', () => {
    expect(speechChunks('One. Two!\n```js\nx\n```\nThree?', 200).join(' ').replace(/\s+/g, ' ')).toBe('One. Two! Three?');
    expect(speechChunks('aaaa. bbbb.', 6).length).toBe(2);
  });
  test('toggle speaks and cancels with an injected engine', async () => {
    class U { constructor(public text: string) {} rate = 1; lang = ''; onend: (() => void) | null = null; }
    vi.stubGlobal('SpeechSynthesisUtterance', U);
    const spoken: U[] = [];
    const cancel = vi.fn();
    const synth = { speak: (u: U) => spoken.push(u), cancel } as unknown as SpeechSynthesis;
    const el = await mount<HTMLElement & { toggle(): void }>('war-chat-read-aloud', { text: 'A. B.', synth });
    el.toggle();
    expect(spoken.length).toBeGreaterThan(0);
    el.toggle();
    expect(cancel).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  test('renders nothing without an engine', async () => {
    const el = await mount('war-chat-read-aloud', { text: 'x' });
    expect(el.shadowRoot!.querySelector('button')).toBeNull();
  });
});

describe('A06-F09 quote', () => {
  test('builds a blockquote', () => {
    expect(quoteText('a\nb')).toBe('> a\n> b\n\n');
  });
});

describe('A06-F10 export', () => {
  test('markdown excludes reasoning, html escapes', () => {
    expect(exportConversation(msgs)).not.toContain('secret');
    expect(exportConversation(msgs, 'markdown', { includeReasoning: true })).toContain('secret');
    expect(exportConversation(msgs, 'html')).toContain('&#60;b&#62;');
    expect(JSON.parse(exportConversation(msgs, 'json'))).toHaveLength(2);
    expect(exportConversation(msgs, 'text')).toContain('You: Hi');
  });
  test('event is cancelable', async () => {
    const el = await mount<HTMLElement & { run(): string }>('war-chat-export', { messages: msgs, format: 'json' });
    const on = vi.fn((e: Event) => e.preventDefault());
    el.addEventListener('war-chat-export', on);
    expect(el.run()).toContain('"id"');
    expect(on).toHaveBeenCalled();
  });
});
