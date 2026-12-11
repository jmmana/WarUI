import { afterEach, describe, expect, test } from 'vitest';
import './launcher.js';

type Launcher = HTMLElement & { mode: string; open: boolean; unread: number; setOpen(o: boolean): void; updateComplete: Promise<boolean> };
afterEach(() => document.body.replaceChildren());

async function make(mode = 'popup') {
  const el = document.createElement('war-chat-launcher') as Launcher;
  el.mode = mode;
  const chat = document.createElement('war-chat') as HTMLElement & { focusComposer?: () => boolean };
  let focused = 0;
  chat.focusComposer = () => ((focused += 1), true);
  el.append(chat);
  document.body.append(el);
  await el.updateComplete;
  return { el, chat, focused: () => focused };
}
const btn = (el: Launcher) => el.shadowRoot!.querySelector<HTMLButtonElement>('[part="button"]')!;
const dialog = (el: Launcher) => el.shadowRoot!.querySelector<HTMLElement>('[part="dialog"]')!;
const message = (el: Launcher, id: string, role: string) =>
  el.querySelector('war-chat')!.dispatchEvent(
    new CustomEvent('war-chat-messages-change', { bubbles: true, composed: true, detail: { messages: [{ id, role }] } }),
  );

describe('war-chat-launcher (CHAT-A10-F07)', () => {
  test('closed popup hides the dialog but keeps the chat mounted; click opens and focuses the composer', async () => {
    const { el, chat, focused } = await make();
    expect(dialog(el).hidden).toBe(true);
    expect(el.contains(chat)).toBe(true);
    const events: boolean[] = [];
    el.addEventListener('war-chat-open-change', (e) => events.push((e as CustomEvent<{ open: boolean }>).detail.open));
    btn(el).click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(dialog(el).hidden).toBe(false);
    expect(dialog(el).getAttribute('role')).toBe('dialog');
    expect(dialog(el).getAttribute('aria-modal')).toBe('false');
    expect(dialog(el).getAttribute('aria-label')).toBe('Chat');
    expect(focused()).toBe(1);
    expect(events).toEqual([true]);
  });

  test('Escape closes and returns focus to the launcher', async () => {
    const { el } = await make();
    el.setOpen(true);
    await el.updateComplete;
    el.querySelector('war-chat')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.shadowRoot!.activeElement).toBe(btn(el));
  });

  test('assistant messages that arrive while closed raise the unread badge; opening clears it', async () => {
    const { el } = await make();
    message(el, 'seed', 'assistant');
    message(el, 'u1', 'user');
    message(el, 'a1', 'assistant');
    message(el, 'a2', 'assistant');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part="badge"]')!.textContent).toBe('2');
    el.setOpen(true);
    await el.updateComplete;
    await el.updateComplete;
    expect(el.unread).toBe(0);
    expect(el.shadowRoot!.querySelector('[part="badge"]')).toBeNull();
    message(el, 'a3', 'assistant');
    expect(el.unread).toBe(0);
  });

  test('inline mode has no launcher and always shows the chat; two launchers are independent', async () => {
    const { el } = await make('inline');
    expect(btn(el)).toBeNull();
    expect(dialog(el).hidden).toBe(false);
    const a = await make();
    const b = await make();
    a.el.setOpen(true);
    await a.el.updateComplete;
    expect(b.el.open).toBe(false);
  });

  test('mode changes keep the same chat node; no inline styles', async () => {
    const { el, chat } = await make('popup');
    el.mode = 'panel';
    await el.updateComplete;
    el.mode = 'fullscreen';
    await el.updateComplete;
    expect(el.querySelector('war-chat')).toBe(chat);
    expect(el.shadowRoot!.querySelector('[style]')).toBeNull();
  });
});
