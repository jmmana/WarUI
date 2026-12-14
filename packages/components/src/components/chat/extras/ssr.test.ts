import { afterEach, describe, expect, test } from 'vitest';
import './transcript.js';
import { hydrate, renderToString, shadowMarkup } from '../../../test-support/ssr-test.js';
import type { ChatMessage } from '../chat-core.js';

const messages: ChatMessage[] = [
  { id: 'u', role: 'user', status: 'complete', createdAt: 1_700_000_000_000, parts: [{ type: 'text', text: 'Show code' }] },
  { id: 'a', role: 'assistant', status: 'streaming', parts: [{ type: 'text', text: 'Here:\n```js\nconst x = 1;\n```' }] },
];
const mounted: Array<{ dispose(): void }> = [];
afterEach(() => mounted.splice(0).forEach((m) => m.dispose()));

describe('server rendering and hydration (CHAT-A13-F06)', () => {
  test('messages and code render on the server inside Declarative Shadow DOM', async () => {
    const html = await renderToString({
      tag: 'war-chat-readonly-transcript',
      attributes: { 'role-labels': true },
      properties: { messages },
    });
    expect(html).toMatch(/shadowroot(mode)?="open"/);
    const shadow = shadowMarkup(html);
    expect(shadow).toContain('Show code');
    expect(shadow).toContain('const x = 1;');
    expect(shadow).toContain('role="log"');
    expect(shadow).toContain('<h3');
  });

  test('a streaming message is rendered as stopped on the server', async () => {
    const html = await renderToString({ tag: 'war-chat-readonly-transcript', properties: { messages } });
    expect(shadowMarkup(html)).toContain('data-status="stopped"');
    expect(shadowMarkup(html)).not.toContain('data-status="streaming"');
  });

  test('the history is identical before and after hydration (no layout change)', async () => {
    const h = await hydrate<HTMLElement>({
      tag: 'war-chat-readonly-transcript',
      properties: { messages },
    });
    mounted.push(h);
    // The host hands the same messages to the upgraded element, as it did on the server.
    Object.assign(h.element, { messages });
    await (h.element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const text = (s: string) => s.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const server = text(shadowMarkup(h.markup));
    const client = text(h.element.shadowRoot?.innerHTML ?? '');
    expect(client).toBe(server);
    expect(client.length).toBeGreaterThan(0);
  });
});
