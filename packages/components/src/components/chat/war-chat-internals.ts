import { type ChatStatus, createFrameBatcher } from './chat-core.js';
import type { WarChat, WarChatAnnouncementKey } from './war-chat.js';

export type AnnouncementKeyOrText = WarChatAnnouncementKey;

/** Creates the private state record of one element. */
function createWarChatInternals() {
  return {
    seen: new Set<string>(),
    initial: true,
    entering: new Set<string>(),
    controllers: new Map<string, AbortController>(),
    started: new Set<string>(),
    replaceId: '',
    stuck: true,
    lastCount: 0,
    observer: undefined as ResizeObserver | undefined,
    snapshot: new Map<
      string,
      { status: ChatStatus; spoken: number; tools: string[]; at: number }
    >(),
    said: new Map<string, number>(),
    stillTimer: undefined as ReturnType<typeof setInterval> | undefined,
    hadMessageFocus: false,
    batcher: undefined as ReturnType<typeof createFrameBatcher> | undefined,
    state: {
      distance: 0,
      newCount: 0,
      growing: false,
      polite: '',
      assertive: '',
    },
    initialRender: true,
    focusedMessage: null as HTMLElement | null,
  };
}

/** Private state of WarChat, kept off the element. */
export type WarChatInternals = ReturnType<typeof createWarChatInternals>;

const INTERNALS = new WeakMap<object, WarChatInternals>();

/** Returns the private state record of an element, creating it on first use. */
export function getWarChatInternals(element: object): WarChatInternals {
  let record = INTERNALS.get(element);
  if (!record) {
    record = createWarChatInternals();
    INTERNALS.set(element, record);
  }
  return record;
}

/** The element as seen by the moved functions: public API plus the protected state they read. */
export type WarChatHost = Pick<WarChat, keyof WarChat> & {
  distance: number;
  newCount: number;
  growing: boolean;
  polite: string;
  assertive: string;
  emit: <T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ) => boolean;
};

/** Casts an element to the host type of the moved functions. */
export function getWarChatHost(element: object): WarChatHost {
  return element as unknown as WarChatHost;
}
