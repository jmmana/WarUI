export interface WarTooltipGuideStep {
  text: string;
  target?: string | HTMLElement;
  id?: string;
}

export interface WarTooltipGuideCap {
  group?: string;
  session?: number;
  daily?: number;
}

export interface WarTooltipGuideCondition {
  event?: string;
  count?: number;
  idle?: number;
  limit?: number;
  cooldown?: number;
}

export type GuideStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type HelpListener = (enabled: boolean, owner: boolean) => void;

interface Usage {
  session: number;
  day: number;
  daily: number;
}

interface HelpMode {
  enabled: boolean;
  owner?: HelpListener;
  listeners: Set<HelpListener>;
}

interface Request {
  priority: number;
  attempt: () => boolean;
  resolve: (accepted: boolean) => void;
}

interface GuideState {
  seen: Set<string>;
  usage: Map<string, Usage>;
  help: Map<string, HelpMode>;
  pending: Request[];
}

const documents = new WeakMap<Document, GuideState>();
const storagePrefix = 'war-tooltip-guide:v1:';
const millisecondsPerDay = 86_400_000;

function state(document: Document): GuideState {
  let local = documents.get(document);
  if (!local) {
    local = { seen: new Set(), usage: new Map(), help: new Map(), pending: [] };
    documents.set(document, local);
  }
  return local;
}

export function numberOr(
  value: unknown,
  fallback: number,
  minimum = 0,
): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(minimum, Math.trunc(value))
    : fallback;
}

function stored(storage: GuideStorage | null, key: string): string | null {
  try {
    return storage?.getItem(storagePrefix + key) ?? null;
  } catch {
    return null;
  }
}

function write(
  storage: GuideStorage | null,
  key: string,
  value: string | null,
): void {
  try {
    if (value === null) storage?.removeItem(storagePrefix + key);
    else storage?.setItem(storagePrefix + key, value);
  } catch {
    // Storage can be blocked or full. In-memory state still applies.
  }
}

export function wasSeen(
  document: Document,
  key: string,
  storage: GuideStorage | null,
): boolean {
  return (
    !!key &&
    (state(document).seen.has(key) || stored(storage, `seen:${key}`) === '1')
  );
}

export function setSeen(
  document: Document,
  key: string,
  storage: GuideStorage | null,
  seen: boolean,
): void {
  if (!key) return;
  const entries = state(document).seen;
  if (seen) entries.add(key);
  else entries.delete(key);
  write(storage, `seen:${key}`, seen ? '1' : null);
}

function capKey(cap: WarTooltipGuideCap): string {
  return typeof cap.group === 'string'
    ? cap.group.trim() || 'default'
    : 'default';
}

export function takeAllowance(
  document: Document,
  cap: WarTooltipGuideCap | null,
  storage: GuideStorage | null,
): boolean {
  if (!cap || typeof cap !== 'object') return true;
  const day = Math.floor(Date.now() / millisecondsPerDay);
  const key = capKey(cap);
  const counters = state(document).usage;
  const usage = counters.get(key) ?? { session: 0, day, daily: 0 };
  if (usage.day !== day) {
    usage.day = day;
    usage.daily = 0;
  }
  const committed = stored(storage, `day:${key}`);
  if (committed) {
    const [storedDay, storedCount] = committed.split(':').map(Number);
    if (
      storedDay === day &&
      Number.isSafeInteger(storedCount) &&
      storedCount! >= 0
    ) {
      usage.daily = Math.max(usage.daily, storedCount!);
    }
  }
  if (
    usage.session >= numberOr(cap.session, Infinity) ||
    usage.daily >= numberOr(cap.daily, Infinity)
  )
    return false;
  usage.session++;
  usage.daily++;
  counters.set(key, usage);
  write(storage, `day:${key}`, `${day}:${usage.daily}`);
  return true;
}

export function resetAllowance(
  document: Document,
  cap: WarTooltipGuideCap | null,
  storage: GuideStorage | null,
): void {
  if (!cap || typeof cap !== 'object') return;
  const key = capKey(cap);
  state(document).usage.delete(key);
  write(storage, `day:${key}`, null);
}

/** All requests from a single turn compete in descending priority order. */
export function enqueueGuide(
  document: Document,
  priority: number,
  attempt: () => boolean,
): Promise<boolean> {
  const local = state(document);
  return new Promise((resolve) => {
    if (!local.pending.length)
      queueMicrotask(() => {
        const pending = local.pending.splice(0);
        pending.sort((first, second) => second.priority - first.priority);
        for (const request of pending) request.resolve(request.attempt());
      });
    local.pending.push({
      priority: Number.isFinite(priority) ? priority : 0,
      attempt,
      resolve,
    });
  });
}

function broadcast(value: HelpMode): void {
  for (const listener of value.listeners)
    listener(value.enabled, value.owner === listener);
}

export function joinHelp(
  document: Document,
  name: string,
  listener: HelpListener,
) {
  const groups = state(document).help;
  const key = typeof name === 'string' ? name.trim() || 'default' : 'default';
  let value = groups.get(key);
  if (!value) {
    value = { enabled: false, listeners: new Set() };
    groups.set(key, value);
  }
  const mode = value;
  mode.listeners.add(listener);
  listener(mode.enabled, false);
  return {
    set(enabled: boolean): void {
      if (mode.enabled === enabled) return;
      mode.enabled = enabled;
      mode.owner = enabled ? (mode.owner ?? listener) : undefined;
      broadcast(mode);
    },
    leave(): void {
      mode.listeners.delete(listener);
      if (!mode.listeners.size) groups.delete(key);
      else if (mode.owner === listener) {
        mode.owner = mode.listeners.values().next().value;
        broadcast(mode);
      }
    },
  };
}

export function helpLink(
  value: string,
  document: Document,
): { href: string; external: boolean } | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  try {
    const url = new URL(value, document.baseURI);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined;
    return {
      href: url.href,
      external: url.origin !== document.location?.origin,
    };
  } catch {
    return undefined;
  }
}
