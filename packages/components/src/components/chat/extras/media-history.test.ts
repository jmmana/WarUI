import { afterEach, describe, expect, test, vi } from 'vitest';
import './media.js';
import './history.js';
import { createScrollStore, normalizeProgress, renderBudget, searchMessages, unreadIndex, virtualWindow } from './core.js';
import type { ChatMessage } from '../chat-core.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

type Upd = { updateComplete: Promise<boolean> };
async function mount<T extends HTMLElement>(tag: string, props: Record<string, unknown> = {}) {
  const el = document.createElement(tag) as T & Upd;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const make = (n: number, from = 0): ChatMessage[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `m${from + i}`,
    role: (i % 2 ? 'assistant' : 'user'),
    status: 'complete' as const,
    parts: [{ type: 'text' as const, text: `Message number ${from + i}` }],
  }));

describe('A08-F03 citations', () => {
  test('hovering a marker highlights its source and back', async () => {
    const p = document.createElement('p');
    p.id = 'txt';
    p.innerHTML = '<sup data-source="s1">1</sup><sup data-source="s2">2</sup>';
    document.body.append(p);
    const el = await mount<HTMLElement & { highlight(id: string): void }>('war-chat-citations', {
      scope: '#txt',
      sources: [{ id: 's1', title: 'One', url: 'https://a.test' }, { id: 's2', title: 'Two', url: 'javascript:x' }],
    });
    await new Promise((r) => setTimeout(r));
    p.querySelector('[data-source=s2]')!.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('li')[1]!.hasAttribute('data-active')).toBe(true);
    expect(p.querySelector('[data-source=s2]')!.hasAttribute('data-active')).toBe(true);
    el.shadowRoot!.querySelectorAll('li')[0]!.dispatchEvent(new MouseEvent('mouseenter'));
    expect(p.querySelector('[data-source=s1]')!.hasAttribute('data-active')).toBe(true);
    expect(p.querySelector('[data-source=s2]')!.hasAttribute('data-active')).toBe(false);
    expect(el.shadowRoot!.querySelectorAll('a')).toHaveLength(1);
  });
});

describe('A08-F04 / F06 image', () => {
  test('lightbox opens and closes and unsafe URLs render nothing', async () => {
    const el = await mount<HTMLElement & { show(): void; hide(): void }>('war-chat-image', { src: 'https://x.test/a.png', alt: 'A cat' });
    const open = vi.fn();
    el.addEventListener('war-chat-image-open', open);
    el.shadowRoot!.querySelector<HTMLElement>('[part=image]')!.click();
    expect(open).toHaveBeenCalledTimes(1);
    expect(el.shadowRoot!.querySelector('img')!.getAttribute('alt')).toBe('A cat');
    const bad = await mount('war-chat-image', { src: 'javascript:alert(1)', alt: 'x' });
    expect(bad.shadowRoot!.querySelector('img')).toBeNull();
  });
  test('generating shows a progressbar then reveals the image', async () => {
    const el = await mount('war-chat-image', { src: 'https://x.test/a.png', alt: 'A', generating: true, progress: 0.5 });
    const bar = el.shadowRoot!.querySelector('[role=progressbar]')!;
    expect(bar.getAttribute('aria-valuenow')).toBe('50');
    expect(el.shadowRoot!.querySelector('img')).toBeNull();
    (el as unknown as { generating: boolean }).generating = false;
    await (el as unknown as Upd).updateComplete;
    expect(el.shadowRoot!.querySelector('img')).not.toBeNull();
  });
});

describe('A08-F07 audio', () => {
  test('renders time and refuses unsafe sources', async () => {
    const el = await mount('war-chat-audio', { src: 'https://x.test/a.mp3', label: 'Voice note', duration: 65 });
    expect(el.shadowRoot!.querySelector('[part=time]')!.textContent).toContain('0:00 / 1:05');
    expect(el.shadowRoot!.querySelector('[part=play]')!.getAttribute('aria-label')).toContain('Voice note');
    const bad = await mount('war-chat-audio', { src: 'javascript:x' });
    expect(bad.shadowRoot!.querySelector('button')).toBeNull();
  });
});

describe('A09 core', () => {
  test('virtualWindow renders only what is near the viewport', () => {
    const w = virtualWindow(new Array<number | undefined>(1000).fill(undefined), 8000, 400, { estimate: 80, overscan: 2 });
    expect(w.start).toBe(98);
    expect(w.end - w.start).toBeLessThan(15);
    expect(w.before).toBe(98 * 80);
    expect(w.after).toBe((1000 - w.end) * 80);
  });
  test('unread index skips the readers own messages', () => {
    const m = make(5);
    expect(unreadIndex(m, 'm1')).toBe(3);
    expect(unreadIndex(m, 'm4')).toBe(-1);
    expect(unreadIndex(m, null)).toBe(1);
  });
  test('search is accent and case insensitive and finds repeats', () => {
    const m: ChatMessage[] = [{ id: 'a', role: 'user', status: 'complete', parts: [{ type: 'text', text: 'Canción canción' }] }];
    expect(searchMessages(m, 'CANCION')).toHaveLength(2);
    expect(searchMessages(m, '  ')).toHaveLength(0);
  });
  test('scroll store survives a failing storage', () => {
    const s = createScrollStore({ getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } });
    s.save('k', { top: 5 });
    expect(s.load('k')).toEqual({ top: 5 });
    expect(s.load('other')).toBeNull();
  });
  test('budget and progress helpers', () => {
    expect(renderBudget(10000, 20).withinBudget).toBe(true);
    expect(renderBudget(10000, 200).withinBudget).toBe(false);
    expect(normalizeProgress(2)).toBe(1);
    expect(normalizeProgress('x')).toBeNull();
  });
});

describe('A09 history element', () => {
  test('F05/F08: 5000 messages mount only a window of rows', async () => {
    const el = await mount<HTMLElement & { stats: { mounted: number; withinBudget: boolean } }>('war-chat-history', { messages: make(5000) });
    const rows = el.shadowRoot!.querySelectorAll('[part=row]').length;
    expect(rows).toBeLessThan(40);
    expect(el.stats.withinBudget).toBe(true);
  });
  test('F04: asks for older messages at the top once, keeps place after prepend', async () => {
    const el = await mount<HTMLElement & { messages: ChatMessage[] }>('war-chat-history', { messages: make(50, 100), hasOlder: true });
    const on = vi.fn();
    el.addEventListener('war-chat-load-older', on);
    const vp = el.shadowRoot!.querySelector<HTMLElement>('[part=viewport]')!;
    vp.scrollTop = 0;
    vp.dispatchEvent(new Event('scroll'));
    vp.dispatchEvent(new Event('scroll'));
    expect(on).toHaveBeenCalledTimes(1);
    el.messages = [...make(10, 0), ...el.messages];
    await el.updateComplete;
    expect(vp.scrollTop).toBe(10 * 80);
  });
  test('F06: scrollToMessage highlights the row and clears it', async () => {
    vi.useFakeTimers();
    const el = await mount<HTMLElement & { scrollToMessage(id: string, o?: object): boolean }>('war-chat-history', { messages: make(300) });
    expect(el.scrollToMessage('nope')).toBe(false);
    expect(el.scrollToMessage('m150')).toBe(true);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[data-id=m150]')!.hasAttribute('data-highlight')).toBe(true);
    vi.advanceTimersByTime(2000);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[data-id=m150]')!.hasAttribute('data-highlight')).toBe(false);
  });
  test('F03: anchorToTop puts the message first', async () => {
    const el = await mount<HTMLElement & { anchorToTop(id: string): void }>('war-chat-history', { messages: make(100) });
    el.anchorToTop('m40');
    expect(el.shadowRoot!.querySelector<HTMLElement>('[part=viewport]')!.scrollTop).toBe(40 * 80);
  });
  test('F07: divider before the first unread message', async () => {
    const el = await mount('war-chat-history', { messages: make(6), lastReadId: 'm1' });
    const divider = el.shadowRoot!.querySelector('[part=divider]')!;
    expect(divider.getAttribute('role')).toBe('separator');
    expect(divider.nextElementSibling!.getAttribute('data-id')).toBe('m3');
  });
  test('F09: position is saved and restored', async () => {
    vi.useFakeTimers();
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const a = await mount('war-chat-history', { messages: make(300), storeKey: 'c1', storage });
    const vp = a.shadowRoot!.querySelector<HTMLElement>('[part=viewport]')!;
    vp.scrollTop = 4000;
    vp.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(300);
    a.remove();
    const b = await mount('war-chat-history', { messages: make(300), storeKey: 'c1', storage });
    expect(b.shadowRoot!.querySelector<HTMLElement>('[part=viewport]')!.scrollTop).toBeGreaterThan(3000);
  });
  test('no inline style attributes are used', async () => {
    const el = await mount('war-chat-history', { messages: make(30) });
    expect(el.shadowRoot!.querySelectorAll('[style]')).toHaveLength(0);
  });
});

describe('A09-F10 search', () => {
  test('steps through hits with Enter and wraps', async () => {
    const el = await mount('war-chat-search', { messages: make(6), query: 'number' });
    const on = vi.fn();
    el.addEventListener('war-chat-search-hit', on);
    const field = el.shadowRoot!.querySelector('input')!;
    for (let i = 0; i < 7; i += 1) field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    const last = (on.mock.calls[6]![0] as CustomEvent<{ index: number; count: number }>).detail;
    expect(last).toMatchObject({ index: 0, count: 6 });
    await (el as unknown as Upd).updateComplete;
    expect(el.shadowRoot!.querySelector('[part=count]')!.textContent).toBe('6 results');
  });
});
