import { afterEach, describe, expect, test, vi } from 'vitest';
import './input-tools.js';
import { charsLeft, filterMenu, findTrigger, formatBytes, matchesAccept, validateAttachment } from './core.js';

afterEach(() => document.body.replaceChildren());

async function mount<T extends HTMLElement>(tag: string, props: Record<string, unknown> = {}) {
  const el = document.createElement(tag) as T & { updateComplete: Promise<boolean> };
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const file = (name: string, size: number, type: string) => {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};

describe('A05-F05 attachments', () => {
  test('accept matching', () => {
    expect(matchesAccept({ name: 'a.PNG', type: 'image/png' }, 'image/*')).toBe(true);
    expect(matchesAccept({ name: 'a.pdf', type: '' }, '.pdf,.txt')).toBe(true);
    expect(matchesAccept({ name: 'a.exe', type: 'x/y' }, 'image/*,.pdf')).toBe(false);
    expect(matchesAccept({ name: 'a', type: '' }, '')).toBe(true);
  });
  test('drop adds accepted files and paste too', async () => {
    const el = await mount<HTMLElement & { add(f: File[]): File[] }>('war-chat-attachments');
    const on = vi.fn();
    el.addEventListener('war-chat-attach', on);
    const dt = { types: ['Files'], files: [file('a.txt', 1, 'text/plain')] };
    const drop = new Event('drop', { cancelable: true }) as Event & { dataTransfer?: unknown };
    drop.dataTransfer = dt;
    el.dispatchEvent(drop);
    expect(on).toHaveBeenCalledTimes(1);
    expect(drop.defaultPrevented).toBe(true);
    const paste = new Event('paste', { cancelable: true }) as Event & { clipboardData?: unknown };
    paste.clipboardData = { files: [file('b.txt', 1, 'text/plain')] };
    el.dispatchEvent(paste);
    expect(on).toHaveBeenCalledTimes(2);
  });
  test('remove button reports the id and chips have names', async () => {
    const el = await mount('war-chat-attachments', { items: [{ id: 'f1', name: 'a.txt', size: 2048, type: 'text/plain' }] });
    const on = vi.fn();
    el.addEventListener('war-chat-attach-remove', on);
    el.shadowRoot!.querySelector<HTMLElement>('[part=remove]')!.click();
    expect((on.mock.calls[0]![0] as CustomEvent).detail).toEqual({ id: 'f1' });
    expect(el.shadowRoot!.querySelector('[part=remove]')!.getAttribute('aria-label')).toBe('Remove a.txt');
  });
});

describe('A05-F06 validation and progress', () => {
  test('rules', () => {
    expect(validateAttachment({ name: 'a', size: 10, type: '' }, { maxSize: 5 })).toBe('too-large');
    expect(validateAttachment({ name: 'a', size: 1, type: 'x/y' }, { accept: 'image/*' })).toBe('wrong-type');
    expect(validateAttachment({ name: 'a', size: 1, type: '' }, { maxCount: 1 }, 1)).toBe('too-many');
    expect(validateAttachment({ name: 'a', size: 1, type: '' }, {}, 9)).toBeNull();
  });
  test('rejects with a localized message and shows progress and errors', async () => {
    const el = await mount<HTMLElement & { add(f: File[]): File[] }>('war-chat-attachments', {
      maxSize: 5,
      locale: 'es',
      items: [
        { id: '1', name: 'up.txt', size: 1, type: '', progress: 0.5 },
        { id: '2', name: 'bad.txt', size: 1, type: '', progress: 1, error: 'x' },
      ],
    });
    const rej = vi.fn();
    el.addEventListener('war-chat-attach-rejected', rej);
    expect(el.add([file('big.txt', 99, 'text/plain')])).toHaveLength(0);
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect((rej.mock.calls[0]![0] as CustomEvent<{ problem: string }>).detail.problem).toBe('too-large');
    expect(el.shadowRoot!.querySelector('[role=status]')!.textContent).toContain('supera');
    expect(el.shadowRoot!.querySelectorAll('progress')).toHaveLength(1);
    expect(el.shadowRoot!.querySelector('[part=error]')!.getAttribute('role')).toBe('alert');
  });
  test('formatBytes', () => {
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(5)).toBe('5 B');
  });
});

describe('A05-F08 counter', () => {
  test('counts code points and states', async () => {
    expect(charsLeft('a😀', 5)).toBe(3);
    const el = await mount('war-chat-counter', { limit: 10, value: '123456789', warnAt: 3 });
    expect(el.getAttribute('state')).toBe('warning');
    (el as unknown as { value: string }).value = '12345678901';
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect(el.getAttribute('state')).toBe('over');
    expect(el.shadowRoot!.querySelector('[role=status]')!.textContent).toContain('over');
  });
});

describe('A05-F09 menu', () => {
  test('trigger detection and filtering', () => {
    expect(findTrigger('hi /he', 6)).toMatchObject({ trigger: '/', query: 'he', start: 3 });
    expect(findTrigger('a/b', 3)).toBeNull();
    expect(filterMenu([{ label: 'Résumé' }, { label: 'Help' }], 'resu')).toHaveLength(1);
  });
  test('keyboard selection emits the item and range', async () => {
    const el = await mount<HTMLElement & { handleKey(k: string): boolean }>('war-chat-menu', {
      text: 'x /s',
      caret: 4,
      commands: [{ id: 'a', label: 'summarize' }, { id: 'b', label: 'search' }],
    });
    const on = vi.fn();
    el.addEventListener('war-chat-menu-select', on);
    expect(el.handleKey('ArrowDown')).toBe(true);
    expect(el.handleKey('Enter')).toBe(true);
    expect((on.mock.calls[0]![0] as CustomEvent).detail).toMatchObject({ item: { id: 'b' }, start: 2, end: 4 });
    expect(el.handleKey('x')).toBe(false);
  });
});

describe('A05-F10 voice', () => {
  test('unsupported shows a message', async () => {
    const el = await mount('war-chat-voice');
    expect(el.shadowRoot!.textContent).toContain('not available');
  });
  test('final and interim results are reported', async () => {
    let inst: { onresult: (e: unknown) => void; onend: () => void } | undefined;
    class R {
      lang = ''; interimResults = false; continuous = false;
      onresult: ((e: unknown) => void) | null = null; onend: (() => void) | null = null; onerror = null;
      constructor() { inst = this as never; }
      start() {} stop() { this.onend?.(); }
    }
    const el = await mount<HTMLElement & { toggle(): void }>('war-chat-voice', { recognition: R });
    const interim = vi.fn(); const final = vi.fn();
    el.addEventListener('war-chat-voice-interim', interim);
    el.addEventListener('war-chat-voice-final', final);
    el.toggle();
    inst!.onresult({ results: [Object.assign([{ transcript: 'hel' }], { isFinal: false })] });
    inst!.onresult({ results: [Object.assign([{ transcript: 'hello' }], { isFinal: true })] });
    expect(interim).toHaveBeenCalledTimes(1);
    expect((final.mock.calls[0]![0] as CustomEvent<{ text: string }>).detail.text).toBe('hello');
    el.toggle();
  });
});

describe('A08-F05 file card', () => {
  test('shows meta and only safe links', async () => {
    const el = await mount('war-chat-file-card', { name: 'r.pdf', size: 2048, type: 'application/pdf', href: 'https://x.test/r.pdf' });
    expect(el.shadowRoot!.querySelector('a')!.getAttribute('rel')).toContain('noopener');
    expect(el.shadowRoot!.textContent).toContain('2 KB');
    (el as unknown as { href: string }).href = 'javascript:alert(1)';
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect(el.shadowRoot!.querySelector('a')).toBeNull();
  });
});
