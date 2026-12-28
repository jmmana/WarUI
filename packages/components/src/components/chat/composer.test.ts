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
  const area = c.shadowRoot!.querySelector('textarea')!;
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
  test('F01 starts at minRows, grows with the text and scrolls after maxRows', async () => {
    const c = await mount({ minRows: 2, maxRows: 6 });
    const area = c.shadowRoot!.querySelector('textarea')!;
    expect(Number(area.rows)).toBe(2);
    expect(area.labels?.[0]?.textContent).toBe('Message');
    // The test DOM measures nothing: 24px for each line and no padding.
    area.style.padding = '0px';
    Object.defineProperty(area, 'scrollHeight', {
      get: () => Math.max(2, area.value.split('\n').length) * 24,
    });
    const type = (lines: number) => {
      area.value = Array.from({ length: lines }, () => 'x').join('\n');
      area.dispatchEvent(new Event('input'));
    };
    type(1);
    expect(area.style.height).toBe('48px');
    type(4);
    expect(area.style.height).toBe('96px');
    expect(area.style.overflowY).toBe('hidden');
    type(9);
    expect(area.style.height).toBe('144px');
    expect(area.style.overflowY).toBe('auto');
    type(1);
    expect(area.style.height).toBe('48px');
  });
  test('typing updates the draft and reports war-change after draft-change', async () => {
    const c = await mount();
    const seen: unknown[] = [];
    for (const type of ['war-chat-draft-change', 'war-change'])
      document.body.addEventListener(type, (e) =>
        seen.push([e.type, (e as CustomEvent<unknown>).detail]),
      );
    const area = c.shadowRoot!.querySelector('textarea')!;
    area.value = 'hi';
    area.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    expect(c.value).toBe('hi');
    expect(seen).toEqual([
      ['war-chat-draft-change', { text: 'hi' }],
      [
        'war-change',
        {
          value: 'hi',
          previousValue: '',
          programmatic: false,
          source: 'user',
        },
      ],
    ]);
  });
  test('keeps the text-area input, focus and blur events apps could hear', async () => {
    const c = await mount({ value: 'a' });
    const seen: unknown[] = [];
    for (const name of ['focus', 'blur', 'input'])
      c.addEventListener(`war-text-area-${name}`, (e) =>
        seen.push([name, (e as CustomEvent<{ value: string }>).detail.value]),
      );
    const area = c.shadowRoot!.querySelector('textarea')!;
    area.dispatchEvent(new FocusEvent('focus'));
    area.value = 'ab';
    area.dispatchEvent(new Event('input'));
    area.dispatchEvent(new FocusEvent('blur'));
    expect(seen).toEqual([
      ['focus', 'a'],
      ['input', 'ab'],
      ['blur', 'ab'],
    ]);
    c.addEventListener('war-text-area-input', (e) => e.preventDefault());
    area.value = 'abc';
    area.dispatchEvent(new Event('input'));
    expect([c.value, area.value]).toEqual(['ab', 'ab']);
  });
  test('sends one set of events when an IME composition ends', async () => {
    const c = await mount({ value: 'a' });
    const seen: unknown[] = [];
    for (const type of [
      'war-text-area-input',
      'war-chat-draft-change',
      'war-change',
    ])
      c.addEventListener(type, () => seen.push(type));
    const area = c.shadowRoot!.querySelector('textarea')!;
    const input = () => area.dispatchEvent(new Event('input'));
    area.dispatchEvent(new CompositionEvent('compositionstart'));
    area.value = 'a\u306b';
    input();
    area.value = 'a\u306b\u307b';
    input();
    c.value = 'outside';
    await c.updateComplete;
    expect([area.value, seen.length]).toEqual(['a\u306b\u307b', 0]);
    area.dispatchEvent(new CompositionEvent('compositionend'));
    input();
    await c.updateComplete;
    expect([c.value, area.value]).toEqual(['a\u306b\u307b', 'a\u306b\u307b']);
    expect(seen).toEqual([
      'war-text-area-input',
      'war-chat-draft-change',
      'war-change',
    ]);
  });
  test('a composition with no end or no text leaves the composer usable', async () => {
    const c = await mount({ value: 'a', draftKey: 'ime' });
    const area = c.shadowRoot!.querySelector('textarea')!;
    const start = () =>
      area.dispatchEvent(new CompositionEvent('compositionstart'));
    start();
    area.value = 'ab';
    area.dispatchEvent(new Event('blur'));
    expect(c.value).toBe('ab');
    start();
    c.value = 'outside';
    await c.updateComplete;
    area.dispatchEvent(new CompositionEvent('compositionend'));
    await c.updateComplete;
    expect([c.value, area.value]).toEqual(['outside', 'outside']);
    start();
    area.value = 'outside!';
    c.remove();
    expect(sessionStorage.getItem('war-chat-draft:ime')).toBe('outside!');
    sessionStorage.removeItem('war-chat-draft:ime');
  });
  test('the resize handle follows locale, the page language and the keys', async () => {
    const c = await mount({ locale: 'es', value: 'x' });
    const area = c.shadowRoot!.querySelector('textarea')!;
    const handle = c.shadowRoot!.querySelector('button')!;
    expect(handle.getAttribute('aria-label')).toContain('Cambiar el tamaño');
    const down = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      cancelable: true,
    });
    handle.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    expect(area.style.height).toBe('24px');
    c.disabled = true;
    await c.updateComplete;
    expect(c.shadowRoot!.querySelector('button')).toBeNull();
    document.documentElement.lang = 'es';
    const page = await mount();
    document.documentElement.lang = '';
    expect(
      page.shadowRoot!.querySelector('button')!.getAttribute('aria-label'),
    ).toContain('Cambiar el tamaño');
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
