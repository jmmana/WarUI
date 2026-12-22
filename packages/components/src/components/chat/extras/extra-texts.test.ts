import { afterEach, describe, expect, it } from 'vitest';
import '../war-chat-conversations.js';
import './transcript.js';
import './structure.js';

/** Mounts the conversation list, a transcript and the shortcut help in one language. */
async function renderExtras(lang: string): Promise<string> {
  document.documentElement.lang = lang;
  const list = document.createElement('war-chat-conversations');
  const transcript = document.createElement('war-chat-readonly-transcript');
  const shortcuts = document.createElement('war-chat-shortcuts');
  Object.assign(shortcuts, { open: true });
  document.body.append(list, transcript, shortcuts);
  const nodes = [list, transcript, shortcuts];
  await new Promise((resolve) => setTimeout(resolve, 20));
  return nodes
    .map((node) => {
      const root = node.shadowRoot!;
      const labels = [...root.querySelectorAll('[aria-label]')].map((e) =>
        e.getAttribute('aria-label'),
      );
      return `${root.textContent} ${labels.join(' ')}`;
    })
    .join(' ');
}

describe('war-chat extra texts', () => {
  afterEach(() => {
    document.body.replaceChildren();
    document.documentElement.lang = '';
  });

  it('follows the Spanish locale', async () => {
    const text = await renderExtras('es');
    for (const part of [
      'Chat nuevo',
      'Aún no hay conversaciones',
      'Transcripción',
      'Detener la generación',
    ])
      expect(text).toContain(part);
  });

  it('keeps the English texts', async () => {
    const text = await renderExtras('en');
    for (const part of [
      'New chat',
      'No conversations yet',
      'Transcript',
      'Stop generating',
    ])
      expect(text).toContain(part);
  });
});
