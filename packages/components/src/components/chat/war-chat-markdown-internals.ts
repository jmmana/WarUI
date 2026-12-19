import type { WarChatMarkdown } from './war-chat-markdown.js';

/** Creates the private state record of one element. */
function createWarChatMarkdownInternals() {
  return {
    state: { loaded: new Set<string>(), openCard: '' },
    cards: 0,
  };
}

/** Private state of WarChatMarkdown, kept off the element. */
export type WarChatMarkdownInternals = ReturnType<typeof createWarChatMarkdownInternals>;

const INTERNALS = new WeakMap<object, WarChatMarkdownInternals>();

/** Returns the private state record of an element, creating it on first use. */
export function getWarChatMarkdownInternals(element: object): WarChatMarkdownInternals {
  let record = INTERNALS.get(element);
  if (!record) {
    record = createWarChatMarkdownInternals();
    INTERNALS.set(element, record);
  }
  return record;
}

/** The element as seen by the moved functions: public API plus the protected state they read. */
export type WarChatMarkdownHost = Pick<WarChatMarkdown, keyof WarChatMarkdown> & {
  loaded: Set<string>;
  openCard: string;
  emit: <T>(name: string, detail: T, options?: { cancelable?: boolean }) => boolean;
};

/** Casts an element to the host type of the moved functions. */
export function getWarChatMarkdownHost(element: WarChatMarkdown): WarChatMarkdownHost {
  return element as unknown as WarChatMarkdownHost;
}
