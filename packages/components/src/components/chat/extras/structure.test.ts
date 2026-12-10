import { afterEach, describe, expect, test, vi } from 'vitest';
import './structure.js';
import './message-tools.js';
import {
  confirmOptimistic,
  createSendQueue,
  createStreamMetrics,
  formatChatDate,
  groupMessages,
  highlightChatCode,
  optimisticMessage,
  planProgress,
  reasoningSummary,
  registerChatHighlighter,
  registerChatMath,
  systemNotice,
  warChatPartsCatalog,
} from './core.js';
import type { ChatMessage } from '../chat-core.js';

afterEach(() => {
  document.body.replaceChildren();
  registerChatMath(null);
  registerChatHighlighter(null);
});
type Upd = { updateComplete: Promise<boolean> };
async function mount<T extends HTMLElement>(tag: string, props: Record<string, unknown> = {}, attrs: Record<string, string> = {}) {
  const el = document.createElement(tag) as T & Upd;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const m = (id: string, role: ChatMessage['role'], t = 0): ChatMessage => ({ id, role, status: 'complete', createdAt: t, parts: [{ type: 'text', text: id }] });

describe('A07-F06 plan / F08 progress', () => {
  test('counts leaf tasks and renders state labels', async () => {
    const tasks = [{ id: '1', label: 'A', state: 'done' as const }, { id: '2', label: 'B', state: 'doing' as const, children: [{ id: '3', label: 'C', state: 'done' as const }, { id: '4', label: 'D', state: 'todo' as const }] }];
    expect(planProgress(tasks)).toEqual({ done: 2, total: 3 });
    const el = await mount('war-chat-plan', { tasks });
    expect(el.shadowRoot!.querySelector('[part=summary]')!.textContent).toContain('2 of 3 done');
    expect(el.shadowRoot!.querySelectorAll('[role=img]')).toHaveLength(4);
  });
  test('progress is determinate or indeterminate', async () => {
    const a = await mount('war-chat-progress', { value: 0.5, label: 'Index' });
    expect(a.shadowRoot!.textContent).toContain('50%');
    const b = await mount('war-chat-progress', {});
    expect(b.shadowRoot!.querySelector('progress')!.hasAttribute('indeterminate')).toBe(true);
  });
  test('reasoning summary keeps the first sentence', () => {
    expect(reasoningSummary('First **idea**. Second.')).toBe('First idea.');
    expect(reasoningSummary('x'.repeat(200), 10)).toHaveLength(10);
  });
});

describe('A04-F05 / F08 hooks', () => {
  test('math falls back to source text and uses the registered renderer', async () => {
    const a = await mount('war-chat-math', { source: 'x^2' });
    expect(a.shadowRoot!.textContent).toContain('x^2');
    registerChatMath((s) => `[${s}]`);
    const b = await mount('war-chat-math', { source: 'y' });
    expect(b.shadowRoot!.textContent).toContain('[y]');
  });
  test('highlighter output is text nodes, never HTML', async () => {
    registerChatHighlighter(() => [{ text: '<b>', token: 'keyword' }]);
    expect(highlightChatCode('x', 'js')).toHaveLength(1);
    const el = await mount('war-chat-code', { code: 'x', language: 'js' });
    expect(el.shadowRoot!.querySelector('b')).toBeNull();
    expect(el.shadowRoot!.querySelector('[data-token=keyword]')!.textContent).toBe('<b>');
  });
});

describe('A11-F05 shortcuts', () => {
  test('? opens help, Escape closes, typing in a field is ignored', async () => {
    const el = await mount<HTMLElement & { open: boolean }>('war-chat-shortcuts');
    const on = vi.fn();
    el.addEventListener('war-chat-shortcut', on);
    const input = document.createElement('input');
    document.body.append(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(el.open).toBe(false);
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(el.open).toBe(true);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role=dialog]')).not.toBeNull();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(el.open).toBe(false);
    expect(on).toHaveBeenCalledTimes(1);
  });
});

describe('A12 bubble / format / catalog, A11-F08, A02-F10, A02-F12', () => {
  test('bubble reflects role, variant, pending and exposes parts', async () => {
    const el = await mount('war-chat-bubble', { roleKind: 'user', variant: 'outlined', pending: true, settle: true });
    expect(el.getAttribute('role-kind')).toBe('user');
    expect(el.hasAttribute('pending')).toBe(true);
    expect(el.shadowRoot!.querySelector('[part=bubble]')!.getAttribute('aria-busy')).toBe('true');
  });
  test('bubble styles have forced-colors and reduced-motion rules and no colour literals', () => {
    const css = customElements.get('war-chat-bubble') as unknown as { elementStyles: { cssText: string }[] };
    const text = css.elementStyles.map((s) => s.cssText).join('');
    expect(text).toContain('forced-colors: active');
    expect(text).toContain('prefers-reduced-motion: reduce');
    expect(text).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
  test('touch target token enlarges buttons on coarse pointers', () => {
    const css = customElements.get('war-chat-feedback') as unknown as { elementStyles: { cssText: string }[] };
    const text = css.elementStyles.map((s) => s.cssText).join('');
    expect(text).toContain('pointer: coarse');
    expect(text).toContain('2.75rem');
  });
  test('catalog lists every extra element', () => {
    for (const tag of Object.keys(warChatPartsCatalog)) expect(tag.startsWith('war-chat-')).toBe(true);
    expect(warChatPartsCatalog['war-chat-bubble']!.parts).toContain('bubble');
  });
  test('formatter follows the locale', async () => {
    const es = await mount('war-chat-format', { kind: 'number', value: 1234567.5, locale: 'es' });
    const en = await mount('war-chat-format', { kind: 'number', value: 1234567.5, locale: 'en' });
    expect(es.shadowRoot!.textContent).not.toBe(en.shadowRoot!.textContent);
    const day = await mount('war-chat-format', { kind: 'date', value: Date.now(), locale: 'es' });
    expect(day.shadowRoot!.textContent).toBe('Hoy');
    expect(formatChatDate(Date.now() - 86_400_000, 'en')).toBe('Yesterday');
  });
  test('optimistic message is confirmed in place', () => {
    const o = optimisticMessage('tmp', 'hi');
    expect(o.status).toBe('pending');
    const out = confirmOptimistic([m('a', 'assistant'), o], 'tmp', m('real', 'user'));
    expect(out.map((x) => x.id)).toEqual(['a', 'real']);
  });
});

describe('A01-F07 / F09 grouping and notices', () => {
  test('groups same role within the window, never system', () => {
    const g = groupMessages([m('1', 'user', 0), m('2', 'user', 1000), m('3', 'user', 10 * 60_000), m('4', 'system'), m('5', 'system')]);
    expect(g.map((x) => x.messages.length)).toEqual([2, 1, 1, 1]);
    expect(systemNotice('n', 'Model changed').meta).toEqual({ notice: 'info' });
  });
  test('transcript renders notices as status rows', async () => {
    const el = await mount('war-chat-transcript', { messages: [m('1', 'user', Date.now()), systemNotice('n', 'Model changed')] });
    expect(el.shadowRoot!.querySelector('[part=notice]')!.getAttribute('role')).toBe('status');
    expect(el.shadowRoot!.querySelectorAll('war-chat-bubble')).toHaveLength(1);
  });
});

describe('A03-F08 queue / F10 metrics', () => {
  test('queue is FIFO and removable', async () => {
    const q = createSendQueue();
    q.push('a'); q.push('b'); q.push('c');
    q.remove(1);
    expect(q.shift()).toBe('a');
    expect(q.peek()).toEqual(['c']);
    const el = await mount('war-chat-queue', { items: ['one'] });
    const on = vi.fn();
    el.addEventListener('war-chat-queue-remove', on);
    el.shadowRoot!.querySelector<HTMLElement>('button')!.click();
    expect((on.mock.calls[0]![0] as CustomEvent<{ index: number }>).detail.index).toBe(0);
  });
  test('metrics compute time to first token and speed', async () => {
    let t = 0;
    const s = createStreamMetrics(() => t);
    t = 500; s.token(); t = 1500; s.token(9);
    expect(s.snapshot()).toMatchObject({ timeToFirstTokenMs: 500, tokens: 10, tokensPerSecond: 10 });
    const el = await mount('war-chat-metrics', { metrics: s.snapshot() });
    expect(el.shadowRoot!.textContent).toContain('10 tokens');
  });
});
