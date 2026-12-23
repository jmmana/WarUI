import { buildSources } from './chat-core.js';
import type { WarChatMessage } from './war-chat-message.js';

export interface Chunk {
  key: number;
  text: string;
  animate: boolean;
}

/** Creates the private state record of one element. */
function createWarChatMessageInternals() {
  return {
    chunks: new Map<number, Chunk[]>(),
    nextKey: 0,
    timer: undefined as ReturnType<typeof setInterval> | undefined,
    mountedAt: Date.now(),
    budget: 0,
    frame: 0,
    state: {
      elapsed: 0,
      copied: false,
      manual: {},
      expanded: new Set<string>(),
    },
    sources: { sources: [], map: {} } as ReturnType<typeof buildSources>,
    dir: null as 'ltr' | 'rtl' | null,
    copyTimer: undefined as ReturnType<typeof setTimeout> | undefined,
    delayTimer: undefined as ReturnType<typeof setTimeout> | undefined,
    delayDone: false,
  };
}

/** Private state of WarChatMessage, kept off the element. */
export type WarChatMessageInternals = ReturnType<
  typeof createWarChatMessageInternals
>;

const INTERNALS = new WeakMap<object, WarChatMessageInternals>();

/** Returns the private state record of an element, creating it on first use. */
export function getWarChatMessageInternals(
  element: object,
): WarChatMessageInternals {
  let record = INTERNALS.get(element);
  if (!record) {
    record = createWarChatMessageInternals();
    INTERNALS.set(element, record);
  }
  return record;
}

/** The element as seen by the moved functions: public API plus the protected state they read. */
export type WarChatMessageHost = Pick<WarChatMessage, keyof WarChatMessage> & {
  elapsed: number;
  copied: boolean;
  manual: Record<number, boolean>;
  expanded: Set<string>;
  renderFeature: (name: string, ...args: unknown[]) => unknown;
  emit: <T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ) => boolean;
};

/** Casts an element to the host type of the moved functions. */
export function getWarChatMessageHost(
  element: WarChatMessage,
): WarChatMessageHost {
  return element as unknown as WarChatMessageHost;
}
