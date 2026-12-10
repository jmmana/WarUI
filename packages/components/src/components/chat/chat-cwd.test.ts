import { afterEach, describe, expect, test } from 'vitest';
import { applyChunk, summarizeSteps, type ChatMessage } from './chat-core.js';
import './war-chat.js';
import './war-chat-steps.js';
import './war-chat-code-block.js';
import type { WarChat } from './war-chat.js';
import type { WarChatSteps } from './war-chat-steps.js';

afterEach(() => document.body.replaceChildren());

const base = (over: Partial<ChatMessage> = {}): ChatMessage => ({
  id: 'a',
  role: 'assistant',
  parts: [],
  status: 'pending',
  ...over,
});

describe('chunks (CHAT-A03-F03 / A01-F08)', () => {
  test('data chunk creates then replaces a custom part by id', () => {
    let m = applyChunk(base(), {
      type: 'data',
      partType: 'result',
      id: 'r1',
      data: { rows: 1 },
    });
    m = applyChunk(m, { type: 'text-delta', text: 'x' });
    m = applyChunk(m, {
      type: 'data',
      partType: 'result',
      id: 'r1',
      data: { rows: 2 },
    });
    const custom = m.parts.filter((p) => p.type === 'custom');
    expect(custom).toHaveLength(1);
    expect(custom[0]).toMatchObject({ kind: 'result', data: { rows: 2 } });
  });
  test('text chunk with replace swaps the accumulated text', () => {
    let m = applyChunk(base(), { type: 'text-delta', text: 'draft ' });
    m = applyChunk(m, { type: 'text-delta', text: 'answer' });
    m = applyChunk(m, { type: 'text', text: 'Final', replace: true });
    expect(m.parts).toEqual([{ type: 'text', text: 'Final' }]);
  });
  test('error chunk keeps code and recoverable', () => {
    const m = applyChunk(base(), {
      type: 'error',
      message: 'boom',
      code: 'E1',
      recoverable: false,
    });
    expect(m).toMatchObject({ errorCode: 'E1', recoverable: false });
  });
  test('activity chunk creates and updates steps without tool or reasoning', () => {
    let m = applyChunk(base(), { type: 'activity', label: 'Plan', id: 's1' });
    m = applyChunk(m, {
      type: 'activity',
      label: 'Plan',
      id: 's1',
      status: 'warning',
      detail: 'Used a fallback',
    });
    expect(m.parts).toHaveLength(1);
    expect(m.parts[0]).toMatchObject({
      type: 'step',
      status: 'warning',
      detail: 'Used a fallback',
    });
  });
});

describe('renderers and retry', () => {
  async function mount(props: Partial<WarChat>) {
    const chat = document.createElement('war-chat');
    Object.assign(chat, props);
    document.body.append(chat);
    await chat.updateComplete;
    const msg = chat.shadowRoot!.querySelector('war-chat-message')!;
    await msg.updateComplete;
    return msg.shadowRoot!;
  }
  test('partRenderers draws a custom part and escapes strings', async () => {
    const root = await mount({
      messages: [
        base({
          status: 'streaming',
          parts: [
            { type: 'custom', kind: 'result', id: 'r', data: '<b>x</b>' },
          ],
        }),
      ],
      partRenderers: {
        result: ({ part, streaming }) => `${String(part.data)}|${streaming}`,
      },
    });
    const el = root.querySelector('[part=custom]')!;
    expect(el.textContent).toContain('<b>x</b>|true');
    expect(el.querySelector('b')).toBeNull();
  });
  test('a throwing renderer falls back to the slot', async () => {
    const root = await mount({
      messages: [
        base({
          status: 'complete',
          parts: [{ type: 'custom', kind: 'result', id: 'r' }],
        }),
      ],
      partRenderers: {
        result: () => {
          throw new Error('x');
        },
      },
    });
    expect(root.querySelector('[part=custom]')).toBeNull();
    expect(root.querySelector('slot[name=part-result]')).not.toBeNull();
  });
  test('toolRenderers replaces the output block', async () => {
    const root = await mount({
      messages: [
        base({
          status: 'complete',
          parts: [{ type: 'tool', name: 'sql', output: [1], state: 'done' }],
        }),
      ],
      toolRenderers: { sql: () => 'CARD' },
    });
    expect(root.querySelector('[part=tool]')!.textContent).toContain('CARD');
    expect(root.querySelector('[part=tool-output]')).toBeNull();
  });
  test('blockRenderers draws a fenced block by language', async () => {
    const root = await mount({
      messages: [
        base({
          status: 'complete',
          parts: [{ type: 'text', text: '```chart\n1,2\n```' }],
        }),
      ],
      blockRenderers: { chart: ({ code }) => `CHART ${code.trim()}` },
    });
    const md = root.querySelector('war-chat-markdown')!;
    await md.updateComplete;
    expect(md.shadowRoot!.querySelector('[part=block]')!.textContent).toContain(
      'CHART 1,2',
    );
  });
  test('retry only shows when recoverable', async () => {
    const mk = (recoverable?: boolean) =>
      mount({
        messages: [base({ status: 'error', error: 'bad', recoverable })],
      });
    expect((await mk(true)).querySelector('[part=retry]')).not.toBeNull();
    document.body.replaceChildren();
    expect((await mk(false)).querySelector('[part=retry]')).toBeNull();
  });
});

describe('steps timeline (CHAT-A07-F05)', () => {
  test('summary counts and text status', async () => {
    const steps = [
      { type: 'step', label: 'a', status: 'done', startedAt: 0, endedAt: 1000 },
      {
        type: 'step',
        label: 'b',
        status: 'warning',
        detail: 'slow',
        startedAt: 1000,
        endedAt: 3000,
      },
      {
        type: 'step',
        label: 'c',
        status: 'error',
        startedAt: 3000,
        endedAt: 4000,
      },
    ] as WarChatSteps['steps'];
    expect(summarizeSteps(steps).durationMs).toBe(4000);
    const el = document.createElement('war-chat-steps');
    el.steps = steps;
    document.body.append(el);
    await el.updateComplete;
    const root = el.shadowRoot!;
    expect(root.querySelector('summary')!.textContent).toBe(
      '3 steps · 1 warning · 1 error · 4.0 s',
    );
    expect(root.querySelector('details')!.open).toBe(false);
    expect(
      root.querySelector('li[data-status=warning]')!.textContent,
    ).toContain('Warning');
    expect(root.querySelector('[part=step-detail]')!.textContent).toBe('slow');
  });
});

describe('war-chat-code-block (CHAT-A04-F04/F06)', () => {
  test('copies value, host controls open', async () => {
    const el = document.createElement('war-chat-code-block');
    el.code = 'select 1';
    el.value = 'SELECT 1;';
    el.collapsible = true;
    el.open = false;
    document.body.append(el);
    await el.updateComplete;
    const root = el.shadowRoot!;
    expect(root.querySelector('pre')).toBeNull();
    const events: boolean[] = [];
    el.addEventListener('war-chat-code-toggle', (e) =>
      events.push((e as CustomEvent<{ open: boolean }>).detail.open),
    );
    root.querySelector<HTMLButtonElement>('[part=toggle]')!.click();
    expect(events).toEqual([true]);
    expect(el.open).toBe(false);
    el.open = true;
    await el.updateComplete;
    expect(root.querySelector('pre')!.textContent).toBe('select 1');
    expect(root.querySelector('war-copy-button')!.value).toBe('SELECT 1;');
  });
});
