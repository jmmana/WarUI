import { afterEach, describe, expect, test } from 'vitest';
import { applyChunk, type ChatMessage } from './chat-core.js';
import './war-chat.js';
import './war-chat-composer.js';
import './war-chat-quick-replies.js';
import './war-chat-conversations.js';
import './war-chat-steps.js';
import './extras/structure.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.lang = '';
});

/** Appends elements inside the shadow root of another element, as a widget does. */
function nest(...elements: HTMLElement[]): ShadowRoot {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.append(...elements);
  document.body.append(host);
  return root;
}

const key = (from: EventTarget, name: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  from.dispatchEvent(event);
  return event;
};

describe('inside another shadow root (CHAT-A13-F01, CHAT-A11-F06)', () => {
  test('Escape stops; a key typed in a nested field is left alone', async () => {
    const shortcuts = document.createElement('war-chat-shortcuts');
    const input = document.createElement('input');
    const root = nest(shortcuts, input);
    await shortcuts.updateComplete;
    const actions: string[] = [];
    root.addEventListener('war-chat-shortcut', (e) =>
      actions.push((e as CustomEvent<{ action: string }>).detail.action),
    );
    expect(key(input, '?').defaultPrevented).toBe(false);
    expect(key(input, '/').defaultPrevented).toBe(false);
    key(input, 'Escape');
    expect(actions).toEqual(['stop']);
  });
  test('quick replies move focus with arrows, Home and End', async () => {
    const replies = document.createElement('war-chat-quick-replies');
    replies.question = 'Which period?';
    replies.options = ['Today', 'This week', 'This month'];
    replies.focusOnShow = true;
    const root = nest(replies);
    await replies.updateComplete;
    const inner = replies.shadowRoot!;
    const focused = () => inner.activeElement?.textContent?.trim();
    expect(root.activeElement).toBe(replies);
    expect(focused()).toBe('Today');
    for (const [name, label] of [
      ['ArrowRight', 'This week'],
      ['End', 'This month'],
      ['ArrowRight', 'Today'],
      ['ArrowLeft', 'This month'],
      ['Home', 'Today'],
    ]) {
      key(inner.activeElement!, name!);
      await replies.updateComplete;
      await Promise.resolve();
      expect(focused()).toBe(label);
    }
    expect(
      inner.querySelector('[role=group]')!.getAttribute('aria-labelledby'),
    ).toBe('q');
  });
  test('the chosen reply stays and the others become inert', async () => {
    const replies = document.createElement('war-chat-quick-replies');
    replies.options = ['A', 'B'];
    nest(replies);
    await replies.updateComplete;
    const chosen: string[] = [];
    replies.addEventListener('war-chat-quick-reply', (e) =>
      chosen.push((e as CustomEvent<{ value: string }>).detail.value),
    );
    const [a, b] = [...replies.shadowRoot!.querySelectorAll('button')];
    b!.click();
    a!.click();
    await replies.updateComplete;
    expect(chosen).toEqual(['B']);
    expect(b!.getAttribute('aria-pressed')).toBe('true');
    expect(a!.getAttribute('aria-disabled')).toBe('true');
  });
  test('conversations: states and Ctrl+K from a nested element', async () => {
    const list = document.createElement('war-chat-conversations');
    list.loading = true;
    const root = nest(list);
    await list.updateComplete;
    const state = () =>
      list.shadowRoot!.querySelector('[part=state]')?.textContent?.trim();
    expect(state()).toBeDefined();
    expect(list.shadowRoot!.querySelector('[role=status]')).not.toBeNull();
    list.loading = false;
    list.error = 'Offline';
    await list.updateComplete;
    expect(list.shadowRoot!.querySelector('[role=alert]')).not.toBeNull();
    list.error = '';
    await list.updateComplete;
    expect(list.shadowRoot!.querySelector('slot[name=empty]')).not.toBeNull();
    let count = 0;
    root.addEventListener('war-chat-new', () => count++);
    key(list, 'k', { ctrlKey: true });
    expect(count).toBe(1);
  });
});

describe('untrusted SQL and guard rejections', () => {
  const sql = 'SELECT 1; DROP TABLE t; -- <img src=x onerror=alert(1)><b>x</b>';
  test('shows SQL with markup as text and keeps the host message', async () => {
    let m: ChatMessage = {
      id: 'a',
      role: 'assistant',
      parts: [],
      status: 'pending',
    };
    m = applyChunk(m, { type: 'tool-call', name: 'sql', input: { sql } });
    m = applyChunk(m, {
      type: 'activity',
      label: 'Check',
      status: 'error',
      detail: sql,
    });
    m = applyChunk(m, {
      type: 'error',
      code: 'write_operation',
      message: `Solo lectura: ${sql}`,
      recoverable: true,
    });
    const chat = document.createElement('war-chat');
    chat.messages = [m];
    nest(chat);
    await chat.updateComplete;
    const row = chat.shadowRoot!.querySelector('war-chat-message')!;
    await row.updateComplete;
    const root = row.shadowRoot!;
    expect(root.querySelector('[part=error] span')!.textContent).toBe(
      `Solo lectura: ${sql}`,
    );
    expect(root.querySelector('[part=retry]')).not.toBeNull();
    expect(root.querySelector('img, b')).toBeNull();
  });
  test('a stream ended by an error chunk stays in error', async () => {
    const chat = document.createElement('war-chat');
    nest(chat);
    const rejected = new ReadableStream<unknown>({
      start(controller) {
        controller.enqueue({
          type: 'error',
          message: 'No',
          recoverable: false,
        });
        controller.close();
      },
    });
    const done = await chat.streamFrom(rejected);
    expect(done).toMatchObject({ status: 'error', error: 'No' });
  });
  test('step summary and labels follow the page language', async () => {
    document.documentElement.lang = 'es';
    const steps = document.createElement('war-chat-steps');
    steps.steps = [{ type: 'step', label: 'a', status: 'warning' }];
    document.body.append(steps);
    await steps.updateComplete;
    expect(steps.summaryText()).toBe('1 paso · 1 advertencia');
  });
});

test('a plain text bubble adds no whitespace (it is pre-wrap)', async () => {
  const chat = document.createElement('war-chat');
  chat.messages = [
    {
      id: 'u',
      role: 'user',
      status: 'complete',
      parts: [{ type: 'text', text: 'Hi' }],
    },
  ];
  document.body.append(chat);
  await chat.updateComplete;
  const row = chat.shadowRoot!.querySelector('war-chat-message')!;
  await row.updateComplete;
  expect(row.shadowRoot!.querySelector('[part=content]')!.textContent).toBe(
    'Hi',
  );
});
