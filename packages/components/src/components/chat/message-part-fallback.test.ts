import { afterEach, describe, expect, test, vi } from 'vitest';
import type { WarFeature } from '../../base/features.js';
import { WarChatMessage } from './war-chat-message.js';

afterEach(() => document.body.replaceChildren());

type Feature = { -readonly [K in keyof WarFeature]: WarFeature[K] };
const features = WarChatMessage.features as unknown as Record<string, Feature>;
const real = {
  markdown: features.markdown!.load,
  replies: features.replies!.load,
};
const offline = () => Promise.reject(new Error('offline'));

async function mount(over: Partial<NonNullable<WarChatMessage['message']>>) {
  const el = document.createElement('war-chat-message');
  el.message = {
    id: 'a',
    role: 'assistant',
    status: 'complete',
    createdAt: Date.now(),
    parts: [],
    ...over,
  };
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarChatMessage, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
const text = (value: string) => [{ type: 'text' as const, text: value }];

// The order matters: a loaded feature stays loaded for the rest of the file.
describe('message parts whose chunk is missing', () => {
  test('an answer shows as escaped plain text when markdown fails to load', async () => {
    const load = vi.fn(offline);
    features.markdown!.load = load;
    const el = await mount({ parts: text('**hi** <img src=x>') });
    expect(q(el, '[part=content]')!.textContent).toBe('**hi** <img src=x>');
    expect(q(el, 'img')).toBeNull();
    // A later render tries again; the failure itself does not cause a render.
    const calls = load.mock.calls.length;
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(load).toHaveBeenCalledTimes(calls);
    el.requestUpdate();
    await el.updateComplete;
    expect(load.mock.calls.length).toBeGreaterThan(calls);
  });

  test('the error and a working retry need no chunk', async () => {
    features.markdown!.load = offline;
    features.replies!.load = offline;
    const el = await mount({ status: 'error', error: 'No network' });
    expect(q(el, '[part=error]')!.textContent).toContain('No network');
    const retried = vi.fn();
    el.addEventListener('war-chat-retry', retried);
    q(el, '[part=retry]')!.click();
    expect(retried).toHaveBeenCalledOnce();
    features.replies!.load = real.replies;
  });

  test('text streamed while markdown loads is not lost', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    features.markdown!.load = () => gate.then(real.markdown);
    // Not `mount`: `updateComplete` would wait for the chunk held back here.
    const el = document.createElement('war-chat-message');
    el.message = { id: 'b', role: 'assistant', status: 'pending', parts: [] };
    document.body.append(el);
    for (const value of ['Hel', 'Hello wor']) {
      el.message = { ...el.message, status: 'streaming', parts: text(value) };
      // `updateComplete` waits for the chunk; the render itself does not.
      await new Promise((resolve) => setTimeout(resolve));
      expect(q(el, '[part=content]')!.textContent).toBe(value);
    }
    release();
    await el.updateComplete;
    const view = q(el, 'war-chat-markdown') as HTMLElement & { source: string };
    expect(view.source).toBe('Hello wor');
  });
});
