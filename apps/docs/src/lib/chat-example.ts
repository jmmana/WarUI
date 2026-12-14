import type { Control, Example, Framework } from './examples.js';

type Attribute = readonly [string, string | true];

const tags: Record<Framework, string> = {
  html: 'war-chat',
  react: 'WarChat',
  angular: 'war-chat-angular',
  vue: 'WarChat',
  blazor: 'WarChat',
};

/** Markup for one framework; `extra` is a note or script appended after the element. */
export function chatSource(
  frame: Framework,
  attributes: readonly Attribute[] = [],
  extra = '',
): string {
  const tag = tags[frame];
  const props = attributes
    .map(([name, value]) => {
      const camel = name.replace(/-([a-z])/g, (_, c: string) =>
        c.toUpperCase(),
      );
      const pascal = camel[0]!.toUpperCase() + camel.slice(1);
      if (frame === 'blazor') return ` ${pascal}="${value}"`;
      if (frame === 'react' || frame === 'vue')
        return value === true ? ` ${camel}` : ` ${camel}="${value}"`;
      return value === true ? ` ${name}` : ` ${name}="${value}"`;
    })
    .join('');
  return `<${tag}${props}></${tag}>${extra ? `\n${extra}` : ''}`;
}

export function chatExample(
  demo: Omit<Example, 'element' | 'status' | 'sources'>,
  source: (frame: Framework) => string,
): Example {
  return {
    ...demo,
    element: 'war-chat',
    status: 'experimental',
    sources: {
      html: source('html'),
      react: source('react'),
      angular: source('angular'),
      vue: source('vue'),
      blazor: source('blazor'),
    },
    async render(target, values) {
      await import('@warlockcode/warui');
      await demo.render(target, values);
    },
  };
}

export type ChatEl = HTMLElement & {
  messages: unknown[];
  beginMessage(init?: object): string;
  appendDelta(id: string, text: string): void;
  appendChunk(id: string, chunk: object): void;
  endMessage(id: string, o?: object): void;
  streamFrom(s: unknown, o?: object): Promise<unknown>;
  stop(): void;
  flush(): void;
  scrollToBottom(): void;
  focusComposer(): boolean;
  generating: boolean;
};

/** A war-chat with a fixed height, attributes applied and the scripted example messages. */
export function makeChat(
  target: HTMLElement,
  attributes: Record<string, string | boolean> = {},
  messages: unknown[] = [],
  props: Record<string, unknown> = {},
): ChatEl {
  const chat = target.ownerDocument.createElement('war-chat') as ChatEl;
  chat.style.blockSize = '20rem';
  chat.style.border = '1px solid var(--war-color-border, currentColor)';
  for (const [name, value] of Object.entries(attributes))
    if (value === true) chat.setAttribute(name, '');
    else if (value !== false) chat.setAttribute(name, String(value));
  Object.assign(chat, props);
  chat.messages = messages;
  target.append(chat);
  return chat;
}

export const sample = [
  {
    id: 'u1',
    role: 'user',
    status: 'complete',
    parts: [{ type: 'text', text: 'What is a web component?' }],
  },
  {
    id: 'a1',
    role: 'assistant',
    status: 'complete',
    parts: [
      {
        type: 'text',
        text: 'A web component is a reusable custom HTML element with its own encapsulated markup and styles.',
      },
    ],
  },
];

export const poem =
  'Streaming text arrives in small pieces, and the interface shows each piece as soon as the next frame is drawn.';

/** Scripted fake stream: no network, words arrive on a timer and stop when the signal aborts. */
export async function* fakeStream(
  text = poem,
  delay = 70,
  signal?: AbortSignal,
) {
  for (const word of text.split(/(?<= )/)) {
    await new Promise((r) => setTimeout(r, delay));
    if (signal?.aborted) return;
    yield word;
  }
}

export function button(
  target: HTMLElement,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const b = target.ownerDocument.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', onClick);
  target.append(b);
  return b;
}

export function status(target: HTMLElement, text = ''): HTMLOutputElement {
  const o = target.ownerDocument.createElement('output');
  o.setAttribute('role', 'status');
  o.textContent = text;
  target.append(o);
  return o;
}

export const motionControl: Control = {
  name: 'motion',
  label: 'Motion',
  type: 'select',
  default: 'auto',
  options: ['auto', 'full', 'reduced', 'none'].map((value) => ({
    value,
    label: value,
  })),
};

export type ComposerEl = HTMLElement & { value: string; busy: boolean };

export function makeComposer(
  target: HTMLElement,
  attributes: Record<string, string | boolean> = {},
): ComposerEl {
  const composer = target.ownerDocument.createElement(
    'war-chat-composer',
  ) as ComposerEl;
  for (const [name, value] of Object.entries(attributes))
    if (value === true) composer.setAttribute(name, '');
    else if (value !== false) composer.setAttribute(name, String(value));
  target.append(composer);
  return composer;
}

export function composerSource(
  frame: Framework,
  attributes: readonly Attribute[] = [],
): string {
  const tag = {
    html: 'war-chat-composer',
    react: 'WarChatComposer',
    angular: 'war-chat-composer-angular',
    vue: 'WarChatComposer',
    blazor: 'WarChatComposer',
  }[frame];
  const props = attributes
    .map(([n, v]) => (v === true ? ` ${n}` : ` ${n}="${v}"`))
    .join('');
  return `<${tag}${props}></${tag}>`;
}

export function composerExample(
  demo: Omit<Example, 'element' | 'status' | 'sources'>,
  source: (frame: Framework) => string,
): Example {
  return { ...chatExample(demo, source), element: 'war-chat-composer' };
}

export type MarkdownEl = HTMLElement & Record<string, unknown>;

export function makeMarkdown(
  target: HTMLElement,
  props: Record<string, unknown> = {},
): MarkdownEl {
  const el = target.ownerDocument.createElement(
    'war-chat-markdown',
  ) as MarkdownEl;
  Object.assign(el, props);
  target.append(el);
  return el;
}

export function markdownSource(
  frame: Framework,
  attributes: readonly Attribute[] = [],
): string {
  const tag = {
    html: 'war-chat-markdown',
    react: 'WarChatMarkdown',
    angular: 'war-chat-markdown-angular',
    vue: 'WarChatMarkdown',
    blazor: 'WarChatMarkdown',
  }[frame];
  const props = attributes
    .map(([n, v]) => (v === true ? ` ${n}` : ` ${n}="${v}"`))
    .join('');
  return `<${tag}${props}></${tag}>`;
}

export function markdownExample(
  demo: Omit<Example, 'element' | 'status' | 'sources'>,
  source: (frame: Framework) => string,
): Example {
  return { ...chatExample(demo, source), element: 'war-chat-markdown' };
}

export const markdownSample =
  '# Heading\n\nSome **bold**, *italic*, ~~gone~~ and `inline code`.\n\n- [x] done\n- [ ] todo\n\n> A quote\n\n| Name | Value |\n|:-----|------:|\n| a | 1 |\n\n```ts\nconst answer = 42;\n```';

export const longChat = Array.from({ length: 24 }, (_, i) => ({
  id: `l${i}`,
  role: i % 2 ? 'assistant' : 'user',
  status: 'complete',
  parts: [
    {
      type: 'text',
      text:
        i % 2
          ? `Answer number ${i}. It has a couple of sentences so the list grows.`
          : `Question number ${i}?`,
    },
  ],
}));

export const answerWithSources = {
  id: 'cite',
  role: 'assistant',
  status: 'complete',
  parts: [
    {
      type: 'text',
      text: 'Web components are supported in every major browser [1]. Shadow DOM isolates styles [1][2][3].',
    },
    {
      type: 'source',
      url: 'https://developer.mozilla.org/docs/Web/API/Web_components',
      title: 'MDN: Web components',
    },
    {
      type: 'source',
      url: 'https://html.spec.whatwg.org/',
      title: 'HTML Standard',
    },
    {
      type: 'source',
      url: 'https://www.w3.org/TR/shadow-dom/',
      title: 'Shadow DOM',
    },
  ],
};
