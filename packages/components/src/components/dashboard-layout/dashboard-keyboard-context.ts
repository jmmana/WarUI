/** What every part of the keyboard rules shares. */
import { LiveRegionController } from '../../controllers/live-region.js';
import './dashboard-keyboard-messages.js';
import type { DashboardBindings } from './dashboard-keyboard-shortcuts.js';
import type {
  DashboardKeyboardOptions,
  DashboardRefusal,
} from './dashboard-keyboard-types.js';
import type { DragHost } from './drag-session.js';
import type { DashboardItem } from './dashboard-layout-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

/** The element with the protected members the keyboard rules use. */
export type KeyboardHost = DragHost & {
  focusId: string;
  modality: 'keyboard' | 'pointer' | 'none';
  speak: (message: string) => void;
  declared(): DashboardItem[];
  live: LiveRegionController;
};

const TABBABLE =
  'a[href],button,input,select,textarea,iframe,summary,[tabindex],[contenteditable="true"]';

/** The shared state of one dashboard's keyboard rules. */
export class KeyboardContext {
  bindings!: DashboardBindings;
  readonly abort = new AbortController();
  /** The panel whose content has the keyboard. */
  enteredId = '';
  maximizedId = '';
  /** True while focus belongs to this dashboard. */
  hasFocus = false;
  private urgent: LiveRegionController | undefined;
  private readonly indexes = new WeakMap<Element, string | null>();

  constructor(
    readonly element: WarDashboardLayout,
    public options: DashboardKeyboardOptions,
  ) {}

  get host(): KeyboardHost {
    return this.element as unknown as KeyboardHost;
  }

  get root(): ShadowRoot {
    return this.element.shadowRoot as ShadowRoot;
  }

  get items(): DashboardItem[] {
    return this.host.view?.items ?? [];
  }

  get isRtl(): boolean {
    const { direction } = this.element as unknown as { direction: string };
    return direction === 'rtl';
  }

  getPanel(id: string): DashboardItem | undefined {
    return this.items.find((p) => p.id === id);
  }

  getTile(id: string): HTMLElement | undefined {
    return this.host.tileFor(id);
  }

  getTitle(id: string): string {
    return this.getPanel(id)?.title ?? this.element.getPanel(id)?.title ?? id;
  }

  /** A text of the dashboard, or the page's template for it. */
  getText(key: string, values: Record<string, string | number> = {}): string {
    const { messages, rtlMessages } = this.options;
    const own = (this.isRtl && rtlMessages?.[key]) || messages?.[key];
    if (own === undefined) return this.host.text(key, values);
    return own.replace(/\{(\w+)\}/g, (all, name: string) =>
      String(values[name] ?? all),
    );
  }

  /** The placeholders of a panel at a place. */
  getValues(
    id: string,
    at: { x: number; y: number; w: number; h: number },
  ): Record<string, string | number> {
    const rows = Math.max(0, ...this.items.map((p) => p.y + p.h));
    return {
      title: this.getTitle(id),
      x: at.x + 1,
      y: at.y + 1,
      w: at.w,
      h: at.h,
      cols: this.host.view?.columns ?? 0,
      rows,
    };
  }

  /** Says a message through the one region of this dashboard. */
  emitAnnouncement(message: string): void {
    if (!this.element.announce || !message) return;
    if (this.options.liveRegionPoliteness === 'assertive') {
      this.urgent ??= new LiveRegionController(this.element, {
        politeness: 'assertive',
      });
      const { handleAnnouncement } = this.element as unknown as {
        handleAnnouncement?: (text: string) => string;
      };
      const said = handleAnnouncement?.(message) ?? message;
      if (!said) return;
      this.urgent.announce(said);
    } else this.host.live.announce(message);
    this.emit('war-announce', { message });
  }

  say(key: string, values?: Record<string, string | number>): void {
    this.emitAnnouncement(this.getText(key, values));
  }

  /** False when a listener cancelled it. */
  emit(type: string, detail: unknown): boolean {
    return this.element.dispatchEvent(
      new CustomEvent(type, {
        detail,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
  }

  refuse(
    action: string,
    id: string,
    reason: DashboardRefusal,
    key: string,
  ): void {
    this.emit('war-action-refused', { action, id, reason });
    this.say(key, { title: this.getTitle(id) });
  }

  private quietDepth = 0;
  private handleRestoreSpeech = () => {};

  /** Holds back the element's own texts and preview events until the returned call. */
  setQuiet(): () => void {
    if (this.quietDepth++ === 0) {
      const own = this.element as unknown as Record<string, unknown>;
      const { speak, send } = this.host;
      own['speak'] = () => {};
      own['send'] = (name: string, detail: { phase?: string }) =>
        name === 'layout-change' &&
        detail.phase !== 'commit' &&
        detail.phase !== undefined
          ? true
          : send.call(this.element, name, detail);
      this.handleRestoreSpeech = () => Object.assign(own, { speak, send });
    }
    return () => {
      if (--this.quietDepth === 0) this.handleRestoreSpeech();
    };
  }

  /** Runs with the element held quiet. */
  applyQuietly<T>(run: () => T): T {
    const restore = this.setQuiet();
    try {
      return run();
    } finally {
      restore();
    }
  }

  /** Everything inside a panel that the Tab key could reach. */
  getContent(tile: HTMLElement): HTMLElement[] {
    const nodes: Element[] = [...tile.children].filter(
      (n) => !n.matches('.grip,.handle'),
    );
    for (const slot of tile.querySelectorAll('slot'))
      nodes.push(...slot.assignedElements({ flatten: true }));
    const found = nodes.flatMap((n) => [n, ...n.querySelectorAll('*')]);
    return [...new Set(found)].filter(
      (n): n is HTMLElement =>
        n.matches(TABBABLE) &&
        !n.matches(':disabled,.grip,.handle,.war-dash__restore'),
    );
  }

  /** Takes an element out of the Tab order, or gives it back its own place. */
  setTabbable(node: HTMLElement, isTabbable: boolean): void {
    if (isTabbable) {
      if (!this.indexes.has(node)) return;
      const own = this.indexes.get(node);
      if (own === null || own === undefined) node.removeAttribute('tabindex');
      else node.setAttribute('tabindex', own);
      this.indexes.delete(node);
    } else {
      if (!this.indexes.has(node))
        this.indexes.set(node, node.getAttribute('tabindex'));
      node.setAttribute('tabindex', '-1');
    }
  }

  isClosed(): boolean {
    return this.abort.signal.aborted;
  }
}
