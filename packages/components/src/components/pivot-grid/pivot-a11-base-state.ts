import { type WarPivotGridA11yExtended as WarPivotGridA11yOptions, type WarPivotGridAriaNode, type WarPivotGridAriaRowInput, WarPivotGridFocusMemory, type WarPivotGridNavPos, WarPivotGridAnnouncer, WarPivotGridShortcuts, type WarPivotGridA11yBundle, getA11yBundle, getA11yText, isRtlLocale } from './pivot-a11.js';

/** What the controller needs from the element. */
export interface WarPivotGridA11yHost {
  readonly shadowRoot: ShadowRoot | null;
  options(): WarPivotGridA11yOptions | undefined;
  label(): string;
  labelledBy(): string | undefined;
  locale(): string | undefined;
  rtl(): boolean;
  rowFieldCount(): number;
  rowFieldNames(): string[];
  rowTree(): WarPivotGridAriaNode | undefined;
  rows(): WarPivotGridAriaRowInput[];
  hasSubtotals(): boolean;
  hasGrandTotal(): boolean;
  loading(): boolean;
  headerRowCount(): number;
  firstRenderedRow(): number;
  emit(name: string, detail: unknown, o?: { cancelable?: boolean }): boolean;
  toggleRow(path: readonly string[], open: boolean): void;
  toggleColumn(path: readonly string[], open: boolean): void;
  scrollToRow(index: number): void;
  shiftColumnMember(key: string, delta: number): boolean;
  requestUpdate(): void;
}


export const CELLS = 'th, td';

export const LIVE = '[data-a11y-live]';

/** Options, announcer, live region and shortcuts of the grid accessibility controller. */
export class PivotA11yStateBase {
  readonly memory = new WarPivotGridFocusMemory();

  protected focused: WarPivotGridNavPos | undefined;

  protected pending: WarPivotGridNavPos | undefined;

  protected warned = false;

  protected liveEl: HTMLElement | undefined;

  readonly announcer: WarPivotGridAnnouncer;

  protected shortcutsCache: WarPivotGridShortcuts | undefined;

  protected shortcutSig = '';

  contextMenuEl: HTMLElement | undefined;


  constructor(protected readonly h: WarPivotGridA11yHost) {
    this.announcer = new WarPivotGridAnnouncer((a) =>
      this.write(a.message, a.politeness),
    );
  }


  get opts(): WarPivotGridA11yOptions {
    return this.h.options() ?? {};
  }

  get enabled(): boolean {
    return this.h.options() !== undefined;
  }

  get bundle(): WarPivotGridA11yBundle {
    return getA11yBundle(this.h.locale(), this.opts.a11yStrings);
  }

  t(key: string, p?: Record<string, string | number>): string {
    return getA11yText(this.bundle, key, p, this.h.locale() || 'en');
  }

  get rtl(): boolean {
    const d = this.opts.direction ?? 'auto';
    if (d === 'rtl') return true;
    if (d === 'ltr') return false;
    return this.h.rtl() || isRtlLocale(this.h.locale());
  }

  get shortcuts(): WarPivotGridShortcuts {
    const sig = JSON.stringify([
      this.opts.keyboardShortcuts,
      this.opts.enableCharacterShortcuts,
    ]);
    if (!this.shortcutsCache || sig !== this.shortcutSig) {
      this.shortcutSig = sig;
      this.shortcutsCache = new WarPivotGridShortcuts(
        this.opts.keyboardShortcuts,
        this.opts.enableCharacterShortcuts === true,
      );
    }
    return this.shortcutsCache;
  }


  protected table(): HTMLTableElement | null {
    return (
      this.h.shadowRoot?.querySelector<HTMLTableElement>(
        'table[role="grid"], table[role="treegrid"]',
      ) ?? null
    );
  }


  summary(rows: number, cols: number): string {
    const tpl = this.opts.announcementTemplates?.recalculated;
    const b = tpl ? { ...this.bundle, recalculated: tpl } : this.bundle;
    return getA11yText(b, 'recalculated', { rows, cols }, this.h.locale() || 'en');
  }


  /* ---------------------------- live region --------------------------- */

  ensureLive(): HTMLElement | undefined {
    const root = this.h.shadowRoot;
    if (!root) return undefined;
    let el = root.querySelector<HTMLElement>(LIVE);
    if (!el) {
      el = document.createElement('div');
      el.className = 'a11y-live';
      el.setAttribute('data-a11y-live', '');
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.setAttribute('aria-atomic', 'true');
      root.append(el);
    }
    this.liveEl = el;
    return el;
  }


  protected write(message: string, politeness: 'polite' | 'assertive'): void {
    const el = this.ensureLive();
    if (!el) return;
    el.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status');
    el.setAttribute('aria-live', politeness);
    el.textContent = message;
  }


  announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    const o = this.opts;
    this.announcer.enabled = o.announcements !== false;
    this.announcer.debounceMs = o.announceDebounceMs ?? 150;
    this.announcer.progressMs = o.progressThresholdMs ?? 2000;
    this.announcer.before = (a) => {
      const ev = new CustomEvent('war-before-announce', {
        detail: { message: a.message, politeness: a.politeness, cancel: false },
        cancelable: true,
        composed: true,
        bubbles: true,
      });
      const host = this.h.shadowRoot?.host;
      host?.dispatchEvent(ev);
      const d = ev.detail;
      if (ev.defaultPrevented || d.cancel) return false;
      return { message: d.message, politeness: d.politeness };
    };
    this.ensureLive();
    this.announcer.announce(message, politeness);
  }
}
