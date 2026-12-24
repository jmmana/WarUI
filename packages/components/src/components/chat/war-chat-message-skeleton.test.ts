import { afterEach, expect, it, vi } from 'vitest';
import './war-chat-message.js';
import type { WarChatMessage } from './war-chat-message.js';
import { loadSkeleton } from './features/waiting.js';

afterEach(() => document.body.replaceChildren());

function pending(): WarChatMessage {
  const element = document.createElement('war-chat-message') as WarChatMessage;
  element.waiting = 'skeleton';
  element.message = { id: 'm', role: 'assistant', status: 'pending', parts: [] };
  document.body.append(element);
  return element;
}

// Runs first: the registration cannot be undone within one file.
it('keeps the message usable when the skeleton fails to load, and asks again', async () => {
  const failed = vi.fn(() => Promise.reject(new Error('offline')));
  await expect(loadSkeleton(failed)).resolves.toBeUndefined();
  await loadSkeleton(failed);
  expect(failed).toHaveBeenCalledTimes(2);
  expect(customElements.get('war-skeleton')).toBeUndefined();
});

it('draws the skeleton when the app imports only the message, however late it arrives', async () => {
  const element = pending();
  const gone = pending();
  await element.updateComplete;
  gone.remove();
  await vi.waitFor(() => expect(element.shadowRoot!.querySelector('war-skeleton')).not.toBeNull());
  const placeholder = element.shadowRoot!.querySelector('war-skeleton')!;
  await vi.waitFor(() => expect(placeholder.shadowRoot?.childElementCount ?? 0).toBeGreaterThan(0));
  expect(gone.isConnected).toBe(false);
});
