import { afterEach, describe, expect, test } from 'vitest';
import './transcript.js';
import { transcriptMessages } from './transcript.js';
import type { ChatMessage } from '../chat-core.js';

type T = HTMLElement & { messages: ChatMessage[]; roleLabels: boolean; expandReasoning: boolean; updateComplete: Promise<boolean> };
afterEach(() => document.body.replaceChildren());
const msgs: ChatMessage[] = [
  { id: '1', role: 'user', status: 'complete', parts: [{ type: 'text', text: 'Hi' }] },
  { id: '2', role: 'assistant', status: 'streaming', parts: [{ type: 'reasoning', text: 'thinking' }, { type: 'text', text: 'Code:\n```js\nlet x = 1;\n```' }] },
];
async function make(props: Partial<T> = {}) {
  const el = document.createElement('war-chat-readonly-transcript') as T;
  el.messages = msgs;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe('compact transcript (CHAT-A10-F08)', () => {
  test('read-only: no composer, buttons or inputs, and no hover dependence', async () => {
    const el = await make();
    const root = el.shadowRoot!;
    expect(root.querySelector('button, input, textarea, war-chat-composer')).toBeNull();
    expect(root.querySelectorAll('article')).toHaveLength(2);
  });

  test('pending and streaming messages render as stopped', async () => {
    expect(transcriptMessages(msgs)[1]!.status).toBe('stopped');
    const el = await make();
    expect(el.shadowRoot!.querySelectorAll('article')[1]!.textContent).toContain('Stopped');
    expect(msgs[1]!.status).toBe('streaming');
  });

  test('role labels replace avatars on request', async () => {
    const el = await make();
    expect(el.shadowRoot!.querySelector('h3')).toBeNull();
    el.roleLabels = true;
    await el.updateComplete;
    expect([...el.shadowRoot!.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['You', 'Assistant']);
  });

  test('reasoning is collapsed unless expanded; code is a pre block', async () => {
    const el = await make();
    const details = () => el.shadowRoot!.querySelector('details')!;
    expect(details().open).toBe(false);
    el.expandReasoning = true;
    await el.updateComplete;
    expect(details().open).toBe(true);
    expect(el.shadowRoot!.querySelector('pre')!.textContent).toBe('let x = 1;\n');
  });

  test('print rules unclip, wrap code and expand reasoning; animations are off', () => {
    const css = (customElements.get('war-chat-readonly-transcript') as unknown as { styles: { cssText?: string }[] }).styles
      .map((s) => s.cssText ?? '')
      .join('');
    expect(css).toMatch(/@media print/);
    expect(css).toMatch(/overflow: visible !important/);
    expect(css).toMatch(/pre-wrap/);
    expect(css).toMatch(/details > :not\(summary\) \{ display: block/);
    expect(css).toMatch(/animation: none !important/);
  });
});
