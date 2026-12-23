/**
 * One timer per document, shared by every subscriber. It wakes on the next
 * boundary that any subscriber shows (second, minute...) and stops while the
 * page is hidden or nobody is subscribed. After sleep or a new device time it
 * catches up when the page is shown or focused, and otherwise within 10 s.
 * Subscribers are only called when what they show has changed.
 */

/** What one subscriber wants to be told about. */
export interface TickSubscription {
  /** Length in ms of the unit shown: 1000 for seconds, 60000 for minutes. */
  readonly unit: number;
  /** Ms added to the device clock before finding the boundaries. */
  readonly getOffset: () => number;
  /** Called once each time a new unit starts, and when the page is shown again. */
  readonly handleTick: () => void;
}

interface Hub {
  readonly document: Document;
  /** Last unit index reported to each subscriber. */
  readonly subscribers: Map<TickSubscription, number>;
  readonly listener: () => void;
  timer: ReturnType<typeof setTimeout> | undefined;
}

/** Longest sleep between two looks at the device clock. */
const LONGEST_WAIT = 10_000;
/** Window events that may follow a sleep or a change of the device time. */
const WAKE_EVENTS = ['pageshow', 'focus'];
const hubs = new WeakMap<Document, Hub>();

const getIndex = (subscriber: TickSubscription): number =>
  Math.floor((Date.now() + subscriber.getOffset()) / subscriber.unit);

/** Ms until the closest boundary of any subscriber. */
function computeDelay(hub: Hub): number {
  let delay = LONGEST_WAIT;
  for (const { unit, getOffset } of hub.subscribers.keys()) {
    const past = (((Date.now() + getOffset()) % unit) + unit) % unit;
    delay = Math.min(delay, unit - past);
  }
  return Math.ceil(delay);
}

function syncTimer(hub: Hub): void {
  clearTimeout(hub.timer);
  hub.timer = undefined;
  if (!hub.subscribers.size || hub.document.visibilityState === 'hidden')
    return;
  hub.timer = setTimeout(() => handleBoundary(hub), computeDelay(hub));
}

function handleBoundary(hub: Hub): void {
  for (const [subscriber, last] of hub.subscribers) {
    const index = getIndex(subscriber);
    if (index === last) continue;
    hub.subscribers.set(subscriber, index);
    subscriber.handleTick();
  }
  syncTimer(hub);
}

function createHub(document: Document): Hub {
  const hub: Hub = {
    document,
    subscribers: new Map(),
    timer: undefined,
    listener: () => {
      if (document.visibilityState === 'hidden') return syncTimer(hub);
      handleBoundary(hub);
    },
  };
  document.addEventListener('visibilitychange', hub.listener);
  for (const name of WAKE_EVENTS)
    document.defaultView?.addEventListener(name, hub.listener);
  hubs.set(document, hub);
  return hub;
}

/** Sets up ticks for one subscriber and returns the function that ends them. */
export function createTickSubscription(
  document: Document,
  subscriber: TickSubscription,
): () => void {
  const hub = hubs.get(document) ?? createHub(document);
  hub.subscribers.set(subscriber, getIndex(subscriber));
  syncTimer(hub);
  return () => {
    if (!hub.subscribers.delete(subscriber)) return;
    syncTimer(hub);
    if (hub.subscribers.size) return;
    document.removeEventListener('visibilitychange', hub.listener);
    for (const name of WAKE_EVENTS)
      document.defaultView?.removeEventListener(name, hub.listener);
    hubs.delete(document);
  };
}
