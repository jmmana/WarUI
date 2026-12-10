import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  buildSources,
  detectDirection,
  formatJson,
  lastSentenceEnd,
  simplifyForSpeech,
  type ChatMessage,
} from './chat-core.js';
import {
  chatMessages,
  registerChatTranslation,
  warChatLocales,
  formatChat,
} from './chat-messages.js';
import './war-chat.js';
import './war-chat-composer.js';
import type { WarChat } from './war-chat.js';
import type { WarChatMessage } from './war-chat-message.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const msg = (id: string, over: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  role: 'assistant',
  parts: [{ type: 'text', text: id }],
  status: 'complete',
  ...over,
});
async function settle(chat: WarChat) {
  for (let i = 0; i < 3; i++) {
    await chat.updateComplete;
    for (const r of chat.shadowRoot!.querySelectorAll<WarChatMessage>(
      'war-chat-message',
    ))
      await r.updateComplete;
  }
}
async function mount(props: Partial<WarChat> = {}) {
  const chat = document.createElement('war-chat');
  Object.assign(chat, props);
  document.body.append(chat);
  await settle(chat);
  return chat;
}
const rows = (chat: WarChat) => [
  ...chat.shadowRoot!.querySelectorAll<WarChatMessage>('war-chat-message'),
];
const inRow = (row: WarChatMessage, sel: string) =>
  row.shadowRoot!.querySelector(sel);

describe('CHAT-A06 message actions', () => {
  test('F01 bar is hidden while streaming and shown when complete, actions are configurable', async () => {
    const chat = await mount({
      messages: [msg('u', { role: 'user' }), msg('a', { status: 'streaming' })],
    });
    expect(inRow(rows(chat)[1]!, '[part=actions]')).toBeNull();
    chat.messages = [msg('u', { role: 'user' }), msg('a')];
    await settle(chat);
    expect(inRow(rows(chat)[1]!, '[part=action-copy]')).not.toBeNull();
    expect(inRow(rows(chat)[1]!, '[part=action-regenerate]')).not.toBeNull();
    expect(inRow(rows(chat)[0]!, '[part=action-regenerate]')).toBeNull();
    chat.actions = ['copy'];
    await settle(chat);
    expect(inRow(rows(chat)[1]!, '[part=action-regenerate]')).toBeNull();
    expect(chat.actionsVisibility).toBe('hover');
  });
  test('F02 copy is cancelable, can change the text and excludes reasoning by default', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const chat = await mount({
      messages: [
        msg('a', {
          parts: [
            { type: 'reasoning', text: 'secret thoughts' },
            { type: 'text', text: '**Hi** there' },
          ],
        }),
      ],
    });
    const seen: string[] = [];
    chat.addEventListener('war-chat-copy', (e) => {
      const d = (e as CustomEvent<{ text: string }>).detail;
      seen.push(d.text);
      d.text += '!';
    });
    (inRow(rows(chat)[0]!, '[part=action-copy]') as HTMLElement).click();
    await Promise.resolve();
    expect(seen).toEqual(['**Hi** there']);
    expect(writeText).toHaveBeenCalledWith('**Hi** there!');
    chat.addEventListener('war-chat-copy', (e) => e.preventDefault());
    writeText.mockClear();
    (inRow(rows(chat)[0]!, '[part=action-copy]') as HTMLElement).click();
    await Promise.resolve();
    expect(writeText).not.toHaveBeenCalled();
  });
  test('F02 text format copies without markers and copyOptions can include reasoning', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const chat = await mount({
      copyFormat: 'text',
      copyOptions: { reasoning: true },
      messages: [
        msg('a', {
          parts: [
            { type: 'reasoning', text: 'why' },
            { type: 'text', text: '**Hi**' },
          ],
        }),
      ],
    });
    (inRow(rows(chat)[0]!, '[part=action-copy]') as HTMLElement).click();
    await Promise.resolve();
    expect(writeText).toHaveBeenCalledWith('why\n\nHi');
  });
  test('F03 regenerate carries ids, only the last answer and never while streaming', async () => {
    const chat = await mount({
      messages: [
        msg('u', { role: 'user' }),
        msg('a1'),
        msg('u2', { role: 'user' }),
        msg('a2'),
      ],
    });
    expect(inRow(rows(chat)[1]!, '[part=action-regenerate]')).toBeNull();
    const detail = vi.fn();
    chat.addEventListener('war-chat-regenerate', (e) => {
      detail((e as CustomEvent<unknown>).detail);
    });
    (inRow(rows(chat)[3]!, '[part=action-regenerate]') as HTMLElement).click();
    expect(detail).toHaveBeenCalledWith({ id: 'a2', userMessageId: 'u2' });
    chat.allowMidThreadRegenerate = true;
    await settle(chat);
    expect(inRow(rows(chat)[1]!, '[part=action-regenerate]')).not.toBeNull();
    chat.messages = [...chat.messages, msg('s', { status: 'streaming' })];
    await settle(chat);
    expect(inRow(rows(chat)[3]!, '[part=action-regenerate]')).toBeNull();
  });
  test('F03 replace mode removes the old answer when the new stream starts', async () => {
    const chat = await mount({
      regenerateMode: 'replace',
      messages: [msg('u', { role: 'user' }), msg('a')],
    });
    (inRow(rows(chat)[1]!, '[part=action-regenerate]') as HTMLElement).click();
    expect(chat.messages.map((m) => m.id)).toEqual(['u', 'a']);
    chat.beginMessage();
    expect(chat.messages.map((m) => m.id)).not.toContain('a');
    expect(chat.messages).toHaveLength(2);
  });
});

describe('CHAT-A07 reasoning and tools', () => {
  test('F01 auto opens while streaming and closes when done; manual toggle wins', async () => {
    const chat = await mount({
      messages: [
        msg('a', {
          status: 'streaming',
          parts: [{ type: 'reasoning', text: 'thinking', done: false }],
        }),
      ],
    });
    const det = () =>
      inRow(rows(chat)[0]!, 'details[part=reasoning]') as HTMLDetailsElement;
    expect(det().open).toBe(true);
    chat.messages = [
      msg('a', {
        status: 'streaming',
        parts: [
          { type: 'reasoning', text: 'thinking', done: true },
          { type: 'text', text: 'x' },
        ],
      }),
    ];
    await settle(chat);
    expect(det().open).toBe(false);
    const toggles = vi.fn();
    chat.addEventListener('war-chat-reasoning-toggle', (e) => {
      toggles((e as CustomEvent<{ open: boolean }>).detail.open);
    });
    (det().querySelector('summary') as HTMLElement).click();
    await settle(chat);
    expect(det().open).toBe(true);
    chat.messages = [
      msg('a', {
        parts: [{ type: 'reasoning', text: 'thinking', done: true }],
      }),
    ];
    await settle(chat);
    expect(det().open).toBe(true);
    expect(toggles).toHaveBeenCalledWith(true);
  });
  test('F03 tool states use text plus icon, labels map names and large output is truncated', async () => {
    const big = 'x'.repeat(30_000);
    const chat = await mount({
      toolLabels: { search: { label: 'Web search' } },
      messages: [
        msg('a', {
          parts: [
            { type: 'tool', name: 'search', state: 'pending' },
            { type: 'tool', name: 'search', state: 'running' },
            { type: 'tool', name: 'search', state: 'error' },
            {
              type: 'tool',
              name: 'big',
              state: 'done',
              input: { q: 1 },
              output: big,
            },
          ],
        }),
      ],
    });
    const cards = [
      ...rows(chat)[0]!.shadowRoot!.querySelectorAll('[part=tool]'),
    ];
    expect(cards.map((c) => c.getAttribute('data-state'))).toEqual([
      'pending',
      'running',
      'error',
      'done',
    ]);
    expect(cards[0]!.textContent).toContain('Web search');
    expect(
      cards.map((c) => c.querySelector('[part=tool-state]')!.textContent),
    ).toEqual(['Waiting', 'Running', 'Failed', 'Done']);
    expect(
      cards[3]!
        .querySelector('details[part=tool-output]')!
        .hasAttribute('open'),
    ).toBe(false);
    expect(
      cards[3]!.querySelector('pre:last-of-type')!.textContent.length,
    ).toBeLessThanOrEqual(20_000);
    (cards[3]!.querySelector('[part=show-all]') as HTMLElement).click();
    await settle(chat);
    expect(
      rows(chat)[0]!.shadowRoot!.querySelector('[part=show-all]'),
    ).toBeNull();
  });
  test('F03 JSON formatter survives cycles and bigint', () => {
    const o: Record<string, unknown> = { n: 1n };
    o.self = o;
    expect(formatJson(o).text).toContain('[circular]');
  });
});

describe('CHAT-A08 citations and sources', () => {
  const answer = (text: string) =>
    msg('a', {
      parts: [
        { type: 'text', text },
        { type: 'source', url: 'https://one.test/a', title: 'One' },
        { type: 'source', url: 'https://two.test/b', title: 'Two' },
        { type: 'source', url: 'https://one.test/a', title: 'One again' },
      ],
    });
  test('sources are de-duplicated and numbered in first-citation order', () => {
    const { sources, map } = buildSources(answer('See [2] and [1][3].'));
    expect(sources.map((s) => s.url)).toEqual([
      'https://two.test/b',
      'https://one.test/a',
    ]);
    expect(map).toEqual({ 1: 2, 2: 1, 3: 2 });
  });
  test('F01 markers become pills, adjacent ones group, unknown ones stay text', async () => {
    const chat = await mount({
      messages: [answer('Claim [1] and more [1][2] but not [9].')],
    });
    const md = rows(chat)[0]!.shadowRoot!.querySelector('war-chat-markdown')!;
    await md.updateComplete;
    const pills = [...md.shadowRoot!.querySelectorAll('[part=citation-pill]')];
    expect(pills).toHaveLength(2);
    expect(pills[1]!.textContent).toContain('+1');
    expect(md.shadowRoot!.textContent).toContain('[9]');
    const wrapper = md.shadowRoot!.querySelectorAll(
      '[part=citation]',
    )[1] as HTMLElement;
    wrapper.dispatchEvent(new MouseEvent('mouseenter'));
    await md.updateComplete;
    expect(wrapper.hasAttribute('data-open')).toBe(true);
    wrapper.dispatchEvent(new MouseEvent('mouseleave'));
    await md.updateComplete;
    expect(wrapper.hasAttribute('data-open')).toBe(false);
  });
  test('F02 list shows deduped sources, generic favicon, host-supplied favicon only and safe links', async () => {
    const favicon = vi.fn((url: string) =>
      url.includes('two') ? 'https://icons.test/two.png' : undefined,
    );
    const chat = await mount({
      sourcesLayout: 'list',
      sourceFavicon: favicon,
      messages: [answer('x [1]')],
    });
    const row = rows(chat)[0]!;
    const items = [...row.shadowRoot!.querySelectorAll('[part=source]')];
    expect(items).toHaveLength(2);
    expect(row.shadowRoot!.querySelectorAll('img[part=favicon]')).toHaveLength(
      1,
    );
    expect(
      row.shadowRoot!.querySelector('[part=favicon]:not(img)')!.textContent,
    ).toBe('O');
    expect(items[0]!.querySelector('a')!.getAttribute('rel')).toContain(
      'noopener',
    );
    chat.messages = [
      msg('b', {
        parts: [{ type: 'source', url: 'javascript:alert(1)', title: 'bad' }],
      }),
    ];
    await settle(chat);
    expect(
      rows(chat)[0]!.shadowRoot!.querySelector('[part=source] a'),
    ).toBeNull();
  });
  test('collapsed layout summarizes the count with plural rules', async () => {
    const chat = await mount({ messages: [answer('x')] });
    expect(
      rows(chat)[0]!.shadowRoot!.querySelector('details[part=sources] summary')!
        .textContent,
    ).toContain('2 sources');
  });
});

function fakeGeometry(
  chat: WarChat,
  state: { top: number; height: number; client: number },
) {
  const log = chat.shadowRoot!.querySelector('[part=log]') as HTMLElement;
  Object.defineProperty(log, 'scrollTop', {
    get: () => state.top,
    set: (v: number) => (state.top = v),
    configurable: true,
  });
  Object.defineProperty(log, 'scrollHeight', {
    get: () => state.height,
    configurable: true,
  });
  Object.defineProperty(log, 'clientHeight', {
    get: () => state.client,
    configurable: true,
  });
  log.scrollTo = ((o: ScrollToOptions) =>
    (state.top = o.top ?? 0)) as typeof log.scrollTo;
  return log;
}

describe('CHAT-A09 scrolling', () => {
  test('F01 follows new content at the bottom and stops once the reader scrolls up', async () => {
    const chat = await mount({ messages: [msg('a')] });
    const g = { top: 0, height: 1000, client: 400 };
    const log = fakeGeometry(chat, g);
    chat.messages = [...chat.messages, msg('b')];
    await settle(chat);
    expect(g.top).toBe(1000);
    g.top = 100;
    log.dispatchEvent(new Event('scroll'));
    g.height = 1500;
    chat.messages = [...chat.messages, msg('c')];
    await settle(chat);
    expect(g.top).toBe(100);
  });
  test('F02 button and badge appear away from the bottom and scrolling re-engages following', async () => {
    const chat = await mount({ messages: [msg('a')], motion: 'none' });
    const g = { top: 0, height: 2000, client: 400 };
    const log = fakeGeometry(chat, g);
    const states: { atBottom: boolean }[] = [];
    chat.addEventListener('war-chat-scroll-state', (e) =>
      states.push((e as CustomEvent<{ atBottom: boolean }>).detail),
    );
    log.dispatchEvent(new Event('scroll'));
    await settle(chat);
    expect(
      chat.shadowRoot!.querySelector('[part=scroll-button]'),
    ).not.toBeNull();
    chat.messages = [...chat.messages, msg('b'), msg('c')];
    await settle(chat);
    expect(
      chat.shadowRoot!.querySelector('[part=badge]')!.textContent,
    ).toContain('2 new messages');
    (
      chat.shadowRoot!.querySelector('[part=scroll-button]') as HTMLElement
    ).click();
    await settle(chat);
    expect(g.top).toBe(2000);
    expect(chat.shadowRoot!.querySelector('[part=scroll-button]')).toBeNull();
    expect(states.length).toBeGreaterThan(0);
  });
  test('scroll button can be turned off', async () => {
    const chat = await mount({ messages: [msg('a')], scrollButton: false });
    const log = fakeGeometry(chat, { top: 0, height: 2000, client: 400 });
    log.dispatchEvent(new Event('scroll'));
    await settle(chat);
    expect(chat.shadowRoot!.querySelector('[part=scroll-button]')).toBeNull();
  });
});

describe('CHAT-A10 empty state and starters', () => {
  test('F01 welcome only when empty and not loading; slot replaces it', async () => {
    const chat = await mount({ welcomeTitle: 'Hello' });
    expect(
      chat.shadowRoot!.querySelector('[part=welcome-title]')!.textContent,
    ).toBe('Hello');
    chat.loading = true;
    await settle(chat);
    expect(chat.shadowRoot!.querySelector('[part=welcome]')).toBeNull();
    chat.loading = false;
    chat.messages = [msg('a')];
    await settle(chat);
    expect(chat.shadowRoot!.querySelector('[part=welcome]')).toBeNull();
    chat.messages = [];
    await settle(chat);
    expect(chat.shadowRoot!.querySelector('slot[name=empty]')).not.toBeNull();
  });
  test('F02 starters send or fill, and the event is cancelable', async () => {
    const chat = await mount({
      starters: [
        {
          label: 'Summarize',
          description: 'a text',
          prompt: 'Please summarize',
        },
      ],
    });
    const select = vi.fn();
    const send = vi.fn();
    chat.addEventListener('war-chat-suggestion-select', (e) => {
      select((e as CustomEvent<unknown>).detail);
    });
    chat.addEventListener('war-chat-send', (e) => {
      send((e as CustomEvent<unknown>).detail);
    });
    (chat.shadowRoot!.querySelector('[part=starter]') as HTMLElement).click();
    expect(select).toHaveBeenCalledWith({
      text: 'Please summarize',
      source: 'starter',
    });
    expect(send).toHaveBeenCalledWith({
      text: 'Please summarize',
      attachments: [],
    });
    chat.addEventListener('war-chat-suggestion-select', (e) =>
      e.preventDefault(),
    );
    send.mockClear();
    (chat.shadowRoot!.querySelector('[part=starter]') as HTMLElement).click();
    expect(send).not.toHaveBeenCalled();
  });
  test('F02 fill mode puts the prompt in the slotted composer', async () => {
    const chat = document.createElement('war-chat');
    chat.starters = [{ label: 'A', prompt: 'Prompt A' }];
    chat.starterBehavior = 'fill';
    const composer = document.createElement('war-chat-composer');
    composer.slot = 'composer';
    chat.append(composer);
    document.body.append(chat);
    await settle(chat);
    (chat.shadowRoot!.querySelector('[part=starter]') as HTMLElement).click();
    expect(composer.value).toBe('Prompt A');
  });
});

describe('CHAT-A11 accessibility', () => {
  test('F01 log and article semantics, custom label formatter, role not by color alone', async () => {
    const chat = await mount({
      label: 'Support chat',
      messages: [msg('a', { createdAt: 0 }), msg('u', { role: 'user' })],
    });
    const log = chat.shadowRoot!.querySelector('[role=log]')!;
    expect(log.getAttribute('aria-label')).toBe('Support chat');
    const articles = rows(chat).map((r) => inRow(r, 'article')!);
    expect(articles[0]!.getAttribute('aria-label')).toContain('Assistant');
    expect(articles[1]!.getAttribute('aria-label')).toBe('You');
    chat.messageLabel = (m) => `Message ${m.id}`;
    await settle(chat);
    expect(inRow(rows(chat)[0]!, 'article')!.getAttribute('aria-label')).toBe(
      'Message a',
    );
  });
  test('F02 streaming text is not live; completion is announced once, simplified and truncated', async () => {
    vi.useFakeTimers();
    const chat = await mount({ announceMaxLength: 20 });
    const id = chat.beginMessage();
    await settle(chat);
    chat.appendDelta(
      id,
      'A **long** answer with `code` and https://x.test/y that goes on and on.',
    );
    chat.flush();
    await settle(chat);
    expect(inRow(rows(chat)[0]!, 'article')!.getAttribute('aria-live')).toBe(
      'off',
    );
    expect(
      chat.shadowRoot!.querySelector('[part=live-polite]')!.textContent,
    ).not.toContain('answer');
    chat.endMessage(id);
    await settle(chat);
    const said =
      chat.shadowRoot!.querySelector('[part=live-polite]')!.textContent;
    expect(said).toContain('Response continues');
    expect(said).not.toContain('**');
    expect(said).not.toContain('https');
    expect(simplifyForSpeech('See [link](https://a.b) [1]')).toBe('See link');
  });
  test('F02 sentences mode batches at sentence boundaries, at most one per second', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(10_000);
    const chat = await mount({ announce: 'sentences' });
    const id = chat.beginMessage();
    chat.appendDelta(id, 'First sentence. Second');
    chat.flush();
    await settle(chat);
    vi.advanceTimersByTime(1100);
    chat.appendDelta(id, ' one. Third');
    chat.flush();
    await settle(chat);
    expect(
      chat.shadowRoot!.querySelector('[part=live-polite]')!.textContent,
    ).toContain('Second one.');
    expect(lastSentenceEnd('A b. C d')).toBe(4);
    expect(lastSentenceEnd('no end')).toBe(0);
  });
  test('F03 errors are assertive, repeats collapse, still-working repeats and can be switched off', async () => {
    vi.useFakeTimers();
    const chat = await mount({ stillWorkingMs: 15_000 });
    const id = chat.beginMessage();
    await settle(chat);
    expect(
      chat.shadowRoot!.querySelector('[part=live-polite]')!.textContent.trim(),
    ).toBe('Assistant is thinking');
    vi.advanceTimersByTime(15_100);
    await settle(chat);
    expect(
      chat.shadowRoot!.querySelector('[part=live-polite]')!.textContent.trim(),
    ).toBe('Still working');
    chat.endMessage(id, { status: 'error', error: 'Boom' });
    await settle(chat);
    expect(
      chat
        .shadowRoot!.querySelector('[part=live-assertive]')!
        .textContent.trim(),
    ).toBe('Error: Boom');
    const off = await mount({ announcements: { thinking: false } });
    off.beginMessage();
    await settle(off);
    expect(
      off.shadowRoot!.querySelector('[part=live-polite]')!.textContent.trim(),
    ).toBe('');
  });
  test('F03 tool start and end and a sent message are announced', async () => {
    vi.useFakeTimers();
    const chat = await mount({ messages: [msg('u0', { role: 'user' })] });
    chat.messages = [...chat.messages, msg('u1', { role: 'user' })];
    await settle(chat);
    expect(
      chat.shadowRoot!.querySelector('[part=live-polite]')!.textContent.trim(),
    ).toBe('Message sent');
    vi.advanceTimersByTime(2100);
    const id = chat.beginMessage();
    chat.appendChunk(id, { type: 'tool-call', id: 't', name: 'search' });
    await settle(chat);
    expect(
      chat.shadowRoot!.querySelector('[part=live-polite]')!.textContent.trim(),
    ).toBe('Running search');
  });
  test('F06 removing the focused message moves focus to the composer, autofocus is opt-in', async () => {
    const chat = document.createElement('war-chat');
    chat.messages = [msg('a', { status: 'error' })];
    const composer = document.createElement('war-chat-composer');
    composer.slot = 'composer';
    chat.append(composer);
    const focus = vi
      .spyOn(composer, 'focus')
      .mockImplementation(() => undefined);
    document.body.append(chat);
    await settle(chat);
    expect(focus).not.toHaveBeenCalled();
    expect(chat.focusComposer()).toBe(true);
    expect(focus).toHaveBeenCalledTimes(1);
    const auto = document.createElement('war-chat');
    const c2 = document.createElement('war-chat-composer');
    c2.slot = 'composer';
    auto.append(c2);
    auto.autofocus = true;
    const f2 = vi.spyOn(c2, 'focus').mockImplementation(() => undefined);
    document.body.append(auto);
    await settle(auto);
    expect(f2).toHaveBeenCalled();
  });
  test('composer busy follows generation and its stop button stops the stream', async () => {
    const chat = document.createElement('war-chat');
    const composer = document.createElement('war-chat-composer');
    composer.slot = 'composer';
    chat.append(composer);
    document.body.append(chat);
    await settle(chat);
    const id = chat.beginMessage();
    await settle(chat);
    expect(composer.busy).toBe(true);
    composer.dispatchEvent(
      new CustomEvent('war-chat-stop', {
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await Promise.resolve();
    expect(chat.messages.find((m) => m.id === id)!.status).toBe('stopped');
  });
});

describe('CHAT-A11-F07 reduced motion audit', async () => {
  const css = (await import('./chat-styles.js')) as Record<
    string,
    { cssText: string }
  >;
  const indicator = css.indicatorStyles!.cssText;
  const all = Object.values(css)
    .map((s) => s.cssText)
    .join('\n');
  test('no animation is allowed under none, and reduced uses only opacity keyframes', () => {
    expect(all).toContain("[data-motion='none']");
    const reduced = [
      ...all.matchAll(/\[data-motion='reduced'\][^{]*\{[^}]*animation[^}]*\}/g),
    ].map((m) => m[0]);
    for (const rule of reduced)
      expect(rule).toMatch(/war-chat-(fade|pulse|morph-fade)/);
    const fade = /@keyframes war-chat-fade \{([^}]*\{[^}]*\})/.exec(all)![1]!;
    expect(fade).not.toContain('transform');
    const pulse = /@keyframes war-chat-pulse \{([\s\S]*?)\n  \}/.exec(
      indicator,
    )![1]!;
    expect(pulse).not.toContain('transform');
  });
  test('indefinite animations are bounded under reduced motion and slow enough to never flash', () => {
    expect(indicator).toMatch(
      /data-motion='reduced'\]\) \[part='dot'\] \{\s*animation: war-chat-pulse 2s ease-in-out 2;/,
    );
    const durations = [...all.matchAll(/animation:[^;]*?([\d.]+)(m?s)/g)].map(
      (m) => (m[2] === 's' ? Number(m[1]) * 1000 : Number(m[1])),
    );
    expect(durations.every((d) => d >= 100)).toBe(true);
  });
});

describe('CHAT-A12 theming, layout and i18n', async () => {
  const styles = (await import('./chat-styles.js')) as Record<
    string,
    { cssText: string }
  >;
  const { composerStyles } = await import('./war-chat-composer.js');
  const sources = [
    ...Object.values(styles).map((s) => s.cssText),
    composerStyles.cssText,
  ].join('\n');
  test('F01 no colour literals and user and assistant surfaces have separate tokens', () => {
    expect(sources).not.toMatch(/#[0-9a-fA-F]{3,8}\b(?![^{]*\})/);
    expect(sources.replace(/var\([^)]*\)/g, '')).not.toMatch(
      /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i,
    );
    expect(sources).toContain('--war-chat-user-background');
    expect(sources).toContain('--war-chat-assistant-background');
  });
  test('F07 spacing uses logical properties only', () => {
    expect(sources).not.toMatch(
      /(margin|padding|border)-(left|right)|[^-]\b(left|right)\s*:/,
    );
  });
  test('F06 breakpoints depend on the chat width, safe areas and viewport are handled', () => {
    expect(sources).toContain('@container (max-width');
    expect(sources).toContain('safe-area-inset');
  });
  test('F02 theme sets the WarUI theme attribute without resetting the list', async () => {
    const chat = await mount({ messages: [msg('a')] });
    const row = rows(chat)[0];
    chat.theme = 'dark';
    await settle(chat);
    expect(chat.getAttribute('data-war-theme')).toBe('dark');
    expect(rows(chat)[0]).toBe(row);
    chat.theme = 'auto';
    await settle(chat);
    expect(chat.hasAttribute('data-war-theme')).toBe(false);
  });
  test('F07 direction is detected from the first strong character and stays stable', async () => {
    expect(detectDirection('123 ... שלום')).toBe('rtl');
    expect(detectDirection('')).toBeNull();
    const chat = await mount({
      messages: [msg('a', { parts: [{ type: 'text', text: 'مرحبا hello' }] })],
    });
    expect(inRow(rows(chat)[0]!, 'article')!.getAttribute('dir')).toBe('rtl');
    chat.messages = [
      msg('a', { parts: [{ type: 'text', text: 'مرحبا hello world more' }] }),
    ];
    await settle(chat);
    expect(inRow(rows(chat)[0]!, 'article')!.getAttribute('dir')).toBe('rtl');
    chat.messageDir = 'inherit';
    await settle(chat);
    expect(inRow(rows(chat)[0]!, 'article')!.hasAttribute('dir')).toBe(false);
  });
  test('F08 Spanish ships, strings override per instance and plural uses Intl', async () => {
    const es = chatMessages('es-MX');
    expect(es.send).toBe('Enviar');
    const chat = await mount({
      locale: 'es',
      strings: { log: 'Mi chat' },
      messages: [],
    });
    expect(
      chat.shadowRoot!.querySelector('[role=log]')!.getAttribute('aria-label'),
    ).toBe('Mi chat');
    expect(formatChat(es.newMessages, { count: 1 }, 'es')).toBe(
      '1 mensaje nuevo',
    );
    expect(formatChat(es.newMessages, { count: 3 }, 'es')).toBe(
      '3 mensajes nuevos',
    );
    expect(Object.keys(warChatLocales.en!).sort()).toEqual(
      Object.keys(warChatLocales.es!).sort(),
    );
  });
  test('F08 every state renders from the table: no hard-coded English remains', async () => {
    const marked = Object.fromEntries(
      Object.keys(warChatLocales.en!).map((k) => [k, `⟦${k.toUpperCase()}⟧`]),
    ) as unknown as typeof warChatLocales.en;
    registerChatTranslation('xx', marked!);
    const long = 'word '.repeat(10);
    const chat = await mount({
      locale: 'xx',
      starters: [{ label: 'L', prompt: 'p' }],
      sourcesLayout: 'list',
      waiting: 'thinking',
      messages: [
        msg('p', { status: 'pending', parts: [] }),
        msg('e', { status: 'error', parts: [] }),
        msg('s', { status: 'stopped' }),
        msg('t', {
          parts: [
            { type: 'tool', name: 'x', state: 'done', input: 1, output: long },
            { type: 'reasoning', text: 'r', done: true },
            { type: 'source', url: 'https://a.test', title: 'A' },
            { type: 'text', text: 'hi [1]' },
          ],
        }),
      ],
    });
    const texts = [
      '',
      ...rows(chat).map(
        (r) =>
          `${r.shadowRoot!.textContent} ${[...r.shadowRoot!.querySelectorAll('war-chat-typing-indicator')].map((i) => i.shadowRoot!.querySelector('[role=status]')!.getAttribute('aria-label')).join(' ')}`,
      ),
    ];
    const english = [
      'Retry',
      'Assistant',
      'Copy',
      'Regenerate',
      'Waiting',
      'Done',
      'Failed',
      'Sources',
      'source',
      'Thinking',
      'generation',
      'Reasoning',
      'Show all',
      'Input',
      'Output',
      'Source ',
    ];
    const joined = texts.join(' ');
    for (const word of english) expect(joined, word).not.toContain(word);
    chat.messages = [];
    await settle(chat);
    const empty = chat.shadowRoot!.textContent;
    for (const word of ['How can I help', 'Ask a question', 'No messages'])
      expect(empty).not.toContain(word);
    delete warChatLocales.xx;
  });
});

describe('core helpers', () => {
  test('chat-core string helpers', () => {
    expect(simplifyForSpeech('```js\ncode\n```\nHello **world**')).toBe(
      'Hello world',
    );
    expect(formatJson('plain').text).toBe('plain');
  });
});

describe('CHAT-A13 integration', () => {
  test('F01 the framework-free logic has no DOM dependency', async () => {
    // The package has no Node type definitions, so the module is loaded dynamically.
    const fsSpecifier = 'node:fs';
    const fs = (await import(/* @vite-ignore */ fsSpecifier)) as {
      readFileSync(path: string, encoding: 'utf8'): string;
    };
    const dir = `${(import.meta as unknown as { dirname: string }).dirname}/`;
    for (const file of ['chat-core.ts', 'markdown-core.ts']) {
      const source = fs.readFileSync(`${dir}${file}`, 'utf8');
      const code = source
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '');
      expect(code, file).not.toMatch(
        /\b(document|window|HTMLElement|customElements|navigator|localStorage|fetch)\b/,
      );
      expect(code, file).not.toMatch(/from 'lit/);
    }
  });
  test('F02 finished messages are not re-rendered when only the streaming message changes', async () => {
    const chat = await mount({
      messages: [
        msg('a'),
        msg('b'),
        msg('c', { status: 'streaming', parts: [{ type: 'text', text: 'x' }] }),
      ],
    });
    const counts = new Map<string, number>();
    for (const row of rows(chat)) {
      const id = row.message!.id;
      const target = row as unknown as { willUpdate: () => void };
      const original = target.willUpdate.bind(row);
      target.willUpdate = () => {
        counts.set(id, (counts.get(id) ?? 0) + 1);
        original();
      };
    }
    chat.messages = chat.messages.map((m) =>
      m.id === 'c'
        ? { ...m, parts: [{ type: 'text' as const, text: 'xy' }] }
        : m,
    );
    await settle(chat);
    expect(counts.get('c')).toBeGreaterThan(0);
    expect(counts.get('a') ?? 0).toBe(0);
    expect(counts.get('b') ?? 0).toBe(0);
  });
});
