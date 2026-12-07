import type { ReactiveController, ReactiveControllerHost } from 'lit';

/** Minimal external store contract. */
export interface WarAlertStore {
  getState(): unknown;
  subscribe(listener: () => void): () => void;
}

/** What a store selector may drive. */
export interface WarAlertSelection {
  visible?: boolean;
  severity?: string;
  heading?: string;
  description?: string;
}

export interface RulesHost extends ReactiveControllerHost, HTMLElement {
  open: boolean;
  severity: string | undefined;
  heading: string;
  description: string;
  when: boolean | undefined;
  visible: boolean | undefined;
  suppressible: boolean;
  suppressionKey: string;
  visibleFrom: string;
  visibleUntil: string;
  now: (() => number) | undefined;
  maxShows: number;
  frequency: number;
  escalateAfter: number;
  escalatedSeverity: string;
  store: WarAlertStore | undefined;
  select: ((state: unknown) => WarAlertSelection) | undefined;
  group: string;
  groupPolicy: 'all' | 'first' | 'highest-severity';
  deferUntil: 'none' | 'idle' | 'interaction' | 'custom';
  deferCondition: (() => boolean) | undefined;
  syncAcrossTabs: boolean;
  broadcastKey: string;
  featureFlag: string;
  experimentVariant: string;
  flagProvider:
    | ((flag: string) => boolean | string | Promise<boolean | string>)
    | undefined;
  flagFallback: boolean;
  emitRule(name: 'escalate', detail: { severity: string }): void;
  dismiss(): boolean;
  show(): void;
}

const RANK: Record<string, number> = {
  error: 4,
  warning: 3,
  success: 2,
  info: 1,
  neutral: 0,
};
const groups = new Map<string, Set<RulesController>>();

function storage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}
const read = (key: string): string | null => {
  try {
    return storage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
};
const write = (key: string, value: string | null): void => {
  try {
    if (value === null) storage()?.removeItem(key);
    else storage()?.setItem(key, value);
  } catch {
    /* storage may be unavailable */
  }
};

export class RulesController implements ReactiveController {
  private storeOff?: () => void;
  private subscribed?: WarAlertStore;
  private groupName = '';
  private windowTimer?: ReturnType<typeof setTimeout>;
  private escalateTimer?: ReturnType<typeof setTimeout>;
  private escalationDone = false;
  private deferred = true;
  private deferStarted = '';
  private cancelDefer?: () => void;
  private channel?: BroadcastChannel;
  private channelName = '';
  private flag: boolean | undefined;
  private flagRequest = '';
  private counted = false;
  private selection: WarAlertSelection = {};

  constructor(private readonly host: RulesHost) {
    host.addController(this);
  }

  private get time(): number {
    return this.host.now?.() ?? Date.now();
  }

  private get countKey(): string {
    return `war-alert:shows:${this.host.suppressionKey || this.host.id}`;
  }
  private get suppressKey(): string {
    return `war-alert:suppressed:${this.host.suppressionKey || this.host.id}`;
  }

  get showCount(): number {
    return Number(read(this.countKey)) || 0;
  }
  resetShowCount(): void {
    write(this.countKey, null);
    this.counted = false;
    this.host.requestUpdate();
  }
  isSuppressed(): boolean {
    return read(this.suppressKey) !== null;
  }
  suppress(value: boolean): void {
    write(this.suppressKey, value ? '1' : null);
    this.host.requestUpdate();
  }

  /** Ends a deferral immediately. */
  showNow(): void {
    this.cancelDefer?.();
    this.cancelDefer = undefined;
    this.deferred = false;
    this.host.requestUpdate();
  }

  cancelEscalation(): void {
    clearTimeout(this.escalateTimer);
    this.escalateTimer = undefined;
    this.escalationDone = true;
  }

  private inWindow(): boolean {
    const from = Date.parse(this.host.visibleFrom);
    const until = Date.parse(this.host.visibleUntil);
    const now = this.time;
    return !(now < from) && !(now > until);
  }

  private ownAllowed(): boolean {
    const host = this.host;
    if (host.when === false || host.visible === false) return false;
    if (this.selection.visible === false) return false;
    if (host.suppressible && this.isSuppressed()) return false;
    if (!this.inWindow()) return false;
    if (host.maxShows > 0 && !this.counted && this.showCount >= host.maxShows)
      return false;
    if (
      host.frequency > 0 &&
      !this.counted &&
      this.time - Number(read(`${this.countKey}:last`)) < host.frequency
    )
      return false;
    if (host.deferUntil !== 'none' && this.deferred) return false;
    if ((host.featureFlag || host.experimentVariant) && !(this.flag ?? false))
      return false;
    return true;
  }

  /** True when a rule keeps the alert off screen. */
  get blocked(): boolean {
    if (!this.ownAllowed()) return true;
    const { group, groupPolicy } = this.host;
    if (!group || groupPolicy === 'all') return false;
    const peers = [...(groups.get(group) ?? [])].filter(
      (peer) => peer.host.open && peer.ownAllowed(),
    );
    if (groupPolicy === 'highest-severity')
      peers.sort(
        (a, b) =>
          (RANK[b.host.severity ?? 'info'] ?? 1) -
          (RANK[a.host.severity ?? 'info'] ?? 1),
      );
    return peers.length > 0 && peers[0] !== this;
  }

  hostUpdate(): void {
    this.syncStore();
    this.syncDefer();
    this.syncFlag();
    this.syncGroup();
  }

  hostUpdated(): void {
    const host = this.host;
    const shown = host.open && !this.blocked;
    if (shown && !this.counted && (host.maxShows > 0 || host.frequency > 0)) {
      this.counted = true;
      write(this.countKey, String(this.showCount + 1));
      write(`${this.countKey}:last`, String(this.time));
    }
    if (!host.open) this.counted = false;
    this.syncWindow();
    this.syncEscalation(shown);
    this.syncChannel();
  }

  hostDisconnected(): void {
    clearTimeout(this.windowTimer);
    clearTimeout(this.escalateTimer);
    this.escalateTimer = undefined;
    this.storeOff?.();
    this.storeOff = this.subscribed = undefined;
    this.cancelDefer?.();
    this.cancelDefer = undefined;
    this.deferStarted = '';
    this.channel?.close();
    this.channel = undefined;
    this.channelName = '';
    groups.get(this.groupName)?.delete(this);
    this.notifyGroup();
    this.groupName = '';
  }

  /** Tells other tabs about a dismissal or an appearance. */
  broadcast(type: 'dismiss' | 'show'): void {
    this.channel?.postMessage({ type });
  }

  private syncStore(): void {
    const { store, select } = this.host;
    if (store !== this.subscribed) {
      this.storeOff?.();
      this.subscribed = store;
      this.storeOff = store?.subscribe(() => this.host.requestUpdate());
    }
    const next = store && select ? select(store.getState()) : {};
    for (const key of ['severity', 'heading', 'description'] as const) {
      const value = next[key];
      if (value !== undefined && value !== this.selection[key])
        this.host[key] = value;
    }
    this.selection = next;
  }

  private syncDefer(): void {
    const { deferUntil, deferCondition } = this.host;
    if (deferUntil === this.deferStarted) return;
    this.cancelDefer?.();
    this.cancelDefer = undefined;
    this.deferStarted = deferUntil;
    this.deferred = deferUntil !== 'none';
    const done = () => this.showNow();
    const view = this.host.ownerDocument.defaultView;
    if (deferUntil === 'idle') {
      const id = setTimeout(done, 200);
      this.cancelDefer = () => clearTimeout(id);
    } else if (deferUntil === 'interaction' && view) {
      const events = ['pointerdown', 'keydown'];
      for (const name of events) view.addEventListener(name, done);
      this.cancelDefer = () => {
        for (const name of events) view.removeEventListener(name, done);
      };
    } else if (deferUntil === 'custom') {
      const id = setInterval(() => {
        if (deferCondition?.() ?? this.host.deferCondition?.()) done();
      }, 100);
      this.cancelDefer = () => clearInterval(id);
    }
  }

  private syncFlag(): void {
    const { featureFlag, experimentVariant, flagProvider, flagFallback } =
      this.host;
    if (!featureFlag && !experimentVariant) return;
    const request = `${featureFlag}|${experimentVariant}|${String(Boolean(flagProvider))}`;
    if (request === this.flagRequest) return;
    this.flagRequest = request;
    const accept = (result: boolean | string) => {
      if (request !== this.flagRequest) return;
      this.flag = experimentVariant
        ? result === experimentVariant
        : result === true;
      this.host.requestUpdate();
    };
    const fail = () => {
      this.flag = flagFallback;
      this.host.requestUpdate();
    };
    if (!flagProvider) {
      this.flag = flagFallback;
      return;
    }
    try {
      const result = flagProvider(featureFlag);
      if (result instanceof Promise) {
        this.flag = undefined;
        void result.then(accept, fail);
      } else accept(result);
    } catch {
      fail();
    }
  }

  private notifyGroup(): void {
    for (const peer of groups.get(this.groupName) ?? [])
      if (peer !== this) peer.host.requestUpdate();
  }

  private syncGroup(): void {
    if (this.host.group !== this.groupName) {
      groups.get(this.groupName)?.delete(this);
      this.notifyGroup();
      this.groupName = this.host.group;
      if (this.groupName) {
        const set = groups.get(this.groupName) ?? new Set();
        groups.set(this.groupName, set.add(this));
        this.notifyGroup();
      }
      this.lastGroupState = '';
    }
    if (!this.groupName) return;
    const state = `${this.host.open}|${this.host.severity}|${this.ownAllowed()}`;
    if (state !== this.lastGroupState) {
      this.lastGroupState = state;
      this.notifyGroup();
    }
  }
  private lastGroupState = '';

  private syncWindow(): void {
    clearTimeout(this.windowTimer);
    const now = this.time;
    const next = [this.host.visibleFrom, this.host.visibleUntil]
      .map((value) => Date.parse(value))
      .filter((at) => at >= now)
      .sort((a, b) => a - b)[0];
    if (next !== undefined)
      this.windowTimer = setTimeout(
        () => this.host.requestUpdate(),
        Math.min(next - now + 1, 2 ** 31 - 1),
      );
  }

  private syncEscalation(shown: boolean): void {
    const { escalateAfter, escalatedSeverity } = this.host;
    if (!shown || !(escalateAfter > 0) || !escalatedSeverity) {
      clearTimeout(this.escalateTimer);
      this.escalateTimer = undefined;
      return;
    }
    if (this.escalateTimer || this.escalationDone) return;
    this.escalateTimer = setTimeout(() => {
      this.escalationDone = true;
      this.host.severity = escalatedSeverity;
      this.host.emitRule('escalate', { severity: escalatedSeverity });
    }, escalateAfter);
  }

  private syncChannel(): void {
    const { syncAcrossTabs, broadcastKey, id } = this.host;
    const name = syncAcrossTabs ? `war-alert:${broadcastKey || id}` : '';
    if (name === this.channelName) return;
    this.channel?.close();
    this.channel = undefined;
    this.channelName = name;
    if (!name || typeof BroadcastChannel === 'undefined') return;
    this.channel = new BroadcastChannel(name);
    this.channel.onmessage = (event: MessageEvent<{ type: string }>) => {
      if (event.data.type === 'dismiss') this.host.dismiss();
      else this.host.show();
    };
  }
}
