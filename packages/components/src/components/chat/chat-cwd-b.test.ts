import { afterEach, describe, expect, test } from 'vitest';
import './war-chat.js';
import './war-chat-composer.js';
import './war-chat-quick-replies.js';
import './war-chat-conversations.js';
import { warChatTestKit as kit } from './chat-test-kit.js';
import type { WarChatQuickReplies } from './war-chat-quick-replies.js';
import type { WarChatConversations } from './war-chat-conversations.js';

afterEach(() => document.body.replaceChildren());
const key = (target: EventTarget, k: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );

async function qr(props: Partial<WarChatQuickReplies> = {}) {
  const el = document.createElement('war-chat-quick-replies');
  Object.assign(
    el,
    { question: 'When?', options: ['Today', 'This week', 'This month'] },
    props,
  );
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const btns = (el: HTMLElement) => [
  ...el.shadowRoot!.querySelectorAll('button'),
];

describe('CHAT-A10-F04 quick replies', () => {
  test('group named by the question, roving tabindex, keys', async () => {
    const el = await qr();
    const g = el.shadowRoot!.querySelector('[role=group]')!;
    expect(g.getAttribute('aria-labelledby')).toBe('q');
    expect(btns(el).map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    btns(el)[0]!.focus();
    key(g, 'ArrowRight');
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).toBe(btns(el)[1]);
    key(g, 'End');
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).toBe(btns(el)[2]);
    key(g, 'ArrowRight');
    await el.updateComplete;
    key(g, 'Home');
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).toBe(btns(el)[0]);
  });
  test('focus-on-show focuses the first option', async () => {
    const el = await qr({ focusOnShow: true });
    expect(el.shadowRoot!.activeElement).toBe(btns(el)[0]);
  });
  test('works while the composer is disabled and the choice stays visible', async () => {
    const composer = document.createElement(
      'war-chat-composer',
    ) as HTMLElement & { disabled: boolean };
    composer.disabled = true;
    document.body.append(composer);
    const el = await qr();
    let got = '';
    el.addEventListener(
      'war-chat-quick-reply',
      (e) => (got = (e as CustomEvent<{ value: string }>).detail.value),
    );
    btns(el)[1]!.click();
    await el.updateComplete;
    expect(got).toBe('This week');
    expect(btns(el)).toHaveLength(3);
    expect(btns(el)[1]!.getAttribute('aria-pressed')).toBe('true');
    btns(el)[0]!.click();
    expect(el.value).toBe('This week');
  });
});

describe('CHAT-A10-F06 conversation list', () => {
  async function list(props: Partial<WarChatConversations> = {}) {
    const el = document.createElement('war-chat-conversations');
    Object.assign(el, props);
    document.body.append(el);
    await el.updateComplete;
    return el;
  }
  test('states, new chat and shortcut', async () => {
    const el = await list({ loading: true });
    expect(el.shadowRoot!.textContent).toContain('Loading conversations');
    el.loading = false;
    await el.updateComplete;
    expect(el.shadowRoot!.textContent).toContain('No conversations yet');
    el.error = 'Boom';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role=alert]')!.textContent).toContain(
      'Boom',
    );
    el.error = '';
    el.items = [{ id: 'a', title: 'First' }];
    await el.updateComplete;
    let news = 0;
    let picked = '';
    el.addEventListener('war-chat-new', () => news++);
    el.addEventListener(
      'war-chat-conversation-select',
      (e) => (picked = (e as CustomEvent<{ id: string }>).detail.id),
    );
    key(document.body, 'k', { ctrlKey: true });
    expect(news).toBe(1);
    el.shadowRoot!.querySelector<HTMLButtonElement>('[part=item]')!.click();
    expect(picked).toBe('a');
    el.compact = true;
    await el.updateComplete;
    expect(el.hasAttribute('compact')).toBe(true);
  });
});

describe('CHAT-A13-F09 test kit', () => {
  test('finds parts through shadow roots and replays a stream', async () => {
    const chat = document.createElement('war-chat');
    document.body.append(chat);
    await chat.updateComplete;
    await kit.replay(chat, [{ type: 'text-delta', text: 'Hello' }]);
    await chat.updateComplete;
    expect(kit.messages(chat).length).toBe(1);
    expect(kit.messages(chat, 'assistant').length).toBe(1);
    expect(kit.chats()).toContain(chat);
  });
});

describe('CHAT-A13-F01 / A11-F06 nested shadow root', () => {
  test('Escape stops generation and queries work inside another shadow root', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const outer = host.attachShadow({ mode: 'open' });
    const chat = document.createElement('war-chat');
    outer.append(chat);
    await chat.updateComplete;
    const id = chat.beginMessage();
    expect(chat.generating).toBe(true);
    await chat.updateComplete;
    // An Escape from elsewhere on the page must not stop it.
    key(document.body, 'Escape');
    expect(chat.generating).toBe(true);
    const log = chat.shadowRoot!.querySelector('[role=log]')!;
    key(log, 'Escape');
    expect(chat.generating).toBe(false);
    expect(id).toBeTruthy();
    expect(kit.messages(outer).length).toBe(1);
  });
});
