import { afterEach, describe, expect, test, vi } from 'vitest';
import './war-chat-composer.js';
import type { WarChatComposer } from './war-chat-composer.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarChatComposer> = {}) {
  const c = document.createElement('war-chat-composer');
  Object.assign(c, props);
  document.body.append(c);
  await c.updateComplete;
  return c;
}
const key = (c: WarChatComposer, init: KeyboardEventInit): KeyboardEvent => {
  const area = c.shadowRoot!.querySelector('war-text-area')!;
  const event = new KeyboardEvent('keydown', {
    key: 'Enter',
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  area.dispatchEvent(event);
  return event;
};
const button = (c: WarChatComposer) =>
  c.shadowRoot!.querySelector('war-icon-button') as HTMLElement & {
    disabled: boolean;
    label: string;
  };

describe('CHAT-A05 composer', () => {
  test('F01 wraps war-text-area with auto-grow and row limits', async () => {
    const c = await mount({ minRows: 2, maxRows: 6 });
    const area = c.shadowRoot!.querySelector('war-text-area')!;
    expect(area.hasAttribute('auto-grow')).toBe(true);
    expect(area.minRows).toBe(2);
    expect(area.maxRows).toBe(6);
  });
  test('F02 Enter sends once, clears the draft and the event is cancelable', async () => {
    const c = await mount({ value: 'hello' });
    const seen = vi.fn();
    c.addEventListener('war-chat-send', (e) => {
      seen((e as CustomEvent<unknown>).detail);
    });
    const event = key(c, {});
    expect(event.defaultPrevented).toBe(true);
    key(c, { repeat: true });
    expect(seen).toHaveBeenCalledTimes(1);
    expect(seen).toHaveBeenCalledWith({ text: 'hello', attachments: [] });
    expect(c.value).toBe('');
  });
  test('F02 cancelling the send keeps the draft', async () => {
    const c = await mount({ value: 'keep' });
    c.addEventListener('war-chat-send', (e) => e.preventDefault());
    key(c, {});
    expect(c.value).toBe('keep');
  });
  test('F02 IME composition, Shift+Enter and empty drafts never submit', async () => {
    const c = await mount({ value: 'x' });
    const seen = vi.fn();
    c.addEventListener('war-chat-send', seen);
    key(c, { isComposing: true });
    key(c, { keyCode: 229 });
    expect(key(c, { shiftKey: true }).defaultPrevented).toBe(false);
    c.value = '  \n ';
    key(c, {});
    expect(seen).not.toHaveBeenCalled();
  });
  test('F02 mod+enter mode needs Ctrl or Cmd', async () => {
    const c = await mount({ value: 'x', submitKey: 'mod+enter' });
    const seen = vi.fn();
    c.addEventListener('war-chat-send', seen);
    key(c, {});
    expect(seen).not.toHaveBeenCalled();
    key(c, { ctrlKey: true });
    expect(seen).toHaveBeenCalledTimes(1);
  });
  test('F02 disabled composer does not send', async () => {
    const c = await mount({ value: 'x', disabled: true });
    expect(c.submit()).toBe(false);
  });
  test('F03 send is disabled when empty; busy turns it into an enabled stop button', async () => {
    const c = await mount();
    expect(button(c).disabled).toBe(true);
    c.value = 'hi';
    await c.updateComplete;
    expect(button(c).disabled).toBe(false);
    c.busy = true;
    c.value = '';
    await c.updateComplete;
    expect(button(c).disabled).toBe(false);
    expect(button(c).label).toBe('Stop');
    const stop = vi.fn();
    c.addEventListener('war-chat-stop', stop);
    button(c).click();
    expect(stop).toHaveBeenCalledTimes(1);
  });
  test('F03 clicking send submits once; the slot replaces the button', async () => {
    const c = await mount({ value: 'go' });
    const seen = vi.fn();
    c.addEventListener('war-chat-send', seen);
    button(c).click();
    expect(seen).toHaveBeenCalledTimes(1);
    expect(c.shadowRoot!.querySelector('slot[name=send]')).not.toBeNull();
  });
});
