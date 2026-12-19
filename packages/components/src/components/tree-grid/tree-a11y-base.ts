import type {
  KeyContext,
  TreeA11yProps,
  TreeAuditResult,
  TreeNavigationMode,
} from './tree-a11y-types.js';
import type { TreeRow } from './tree-model.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { devWarn } from '../../base/dev-warn.js';
import { type PropertyValues, type TemplateResult, html, nothing } from 'lit';
import { treeFormat } from './tree-a11y-format.js';
import { treeLocaleDirection } from './tree-intl.js';

/** State, localized messages and live announcements of the accessibility layer. */
export abstract class TreeA11yBase {
  abstract announce(
    key: string,
    vars?: Record<string, string | number>,
    category?: string,
    politeness?: 'polite' | 'assertive',
  ): void;
  abstract mode(): TreeNavigationMode | undefined;
  protected abstract onExpansion(
    e: CustomEvent<{ rowId: string; source?: string }>,
    open: boolean,
  ): void;
  protected abstract finishLoad(
    id: string,
    outcome: 'loaded' | 'empty' | 'loadError',
    count: number,
  ): void;
  protected abstract onMedia: () => void;
  protected abstract bindMedia(): void;
  protected abstract helpKey(event: KeyboardEvent): boolean;
  protected abstract interactionKey(
    event: KeyboardEvent,
    target: HTMLElement,
  ): boolean;
  protected abstract maybeEnterInteraction(
    event: KeyboardEvent,
    row: HTMLElement,
    target: HTMLElement,
  ): boolean;
  protected abstract keyHorizontal(ctx: KeyContext): boolean;
  protected abstract keyboardReorder(
    event: KeyboardEvent,
    combo: string,
    id: string,
  ): boolean;
  abstract openKeyboardHelp(from?: HTMLElement): void;
  abstract expandSiblings(id: string): string[];
  protected abstract typeaheadKey(
    event: KeyboardEvent,
    rows: TreeRow[],
    at: number,
  ): boolean;

  liveText = '';

  protected lastSource: 'keyboard' | 'pointer' | 'api' = 'api';

  protected lastFocus = '';

  protected liveCategory = '';

  protected timers = new Map<string, ReturnType<typeof setTimeout>>();

  protected pending = new Map<string, { msg: string; politeness: string }>();

  protected lastKeys: string[] = [];

  protected typeBuffer = '';

  protected typeTimer: ReturnType<typeof setTimeout> | undefined;

  protected composing = false;

  protected hybridCell = false;

  protected warned = new Set<string>();

  protected loadTimers = new Map<string, ReturnType<typeof setTimeout>>();

  protected loadAnnounced = new Set<string>();

  protected reducedQuery: MediaQueryList | undefined;

  protected reducedNow = false;

  protected recovering: { reason: string; target: string } | undefined;

  protected helpReturn: HTMLElement | undefined;

  helpOpen = false;

  interacting: { rowId: string; colId: string } | undefined;

  politeness: 'polite' | 'assertive' = 'polite';

  lastAudit: TreeAuditResult | undefined;

  constructor(protected readonly grid: WarTreeGrid) {
    grid.addEventListener('war-row-expand', (e) =>
      this.onExpansion(
        e as CustomEvent<{ rowId: string; source?: string }>,
        true,
      ),
    );
    grid.addEventListener('war-row-collapse', (e) =>
      this.onExpansion(
        e as CustomEvent<{ rowId: string; source?: string }>,
        false,
      ),
    );
    grid.addEventListener('war-children-loaded', (e) => {
      const d = (e as CustomEvent<{ id: string; count: number }>).detail;
      this.finishLoad(d.id, d.count ? 'loaded' : 'empty', d.count);
    });
    grid.addEventListener('war-children-load-error', (e) =>
      this.finishLoad(
        (e as CustomEvent<{ id: string }>).detail.id,
        'loadError',
        0,
      ),
    );
    grid.addEventListener('war-sort-changed', () =>
      this.announce('sorted', {}, 'sort'),
    );
    grid.addEventListener('war-filter-changed', (e) => {
      const d = (e as CustomEvent<{ matches?: number }>).detail;
      if (typeof d.matches === 'number')
        this.announce('filtered', { count: d.matches }, 'filter');
    });
    grid.addEventListener('focusin', (e) => this.onFocusIn(e));
    grid.addEventListener(
      'pointerdown',
      () => (this.lastSource = 'pointer'),
      true,
    );
    grid.addEventListener('compositionstart', () => (this.composing = true));
    grid.addEventListener('compositionend', () => (this.composing = false));
  }

  protected onFocusIn(e: Event): void {
    const t = e.target as HTMLElement;
    if (t === this.grid || !t.closest) return;
    const row = t.closest<HTMLElement>('.row[data-key]');
    if (!row || row.dataset['context'] || row.dataset['sticky']) return;
    const cell = t.closest<HTMLElement>('.cell[data-field]');
    const rowId = row.dataset['key']!;
    const colId = cell?.dataset['field'];
    const sig = `${rowId}|${colId ?? ''}`;
    if (sig === this.lastFocus) return;
    this.lastFocus = sig;
    const source = this.lastSource;
    this.lastSource = 'api';
    if (t === row) this.fire('row-focus', { rowId, source });
    this.fire('cell-focus', {
      rowId,
      colId: colId ?? this.grid.treeField,
      source,
    });
  }

  protected get g(): WarTreeGrid & TreeA11yProps {
    return this.grid;
  }

  protected fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }

  dispose(): void {
    for (const t of this.timers.values()) clearTimeout(t);
    for (const t of this.loadTimers.values()) clearTimeout(t);
    clearTimeout(this.typeTimer);
    this.timers.clear();
    this.loadTimers.clear();
    this.reducedQuery?.removeEventListener('change', this.onMedia);
    this.reducedQuery = undefined;
  }

  protected warnOnce(key: string, message: string): void {
    if (this.warned.has(key)) return;
    this.warned.add(key);
    devWarn('war-tree-grid', message, true);
  }

  sync(changed: PropertyValues): void {
    if (changed.has('motion') || !this.reducedQuery) this.bindMedia();
    if (changed.has('locale') || changed.has('a11yMessages'))
      this.checkMessages();
  }

  // ------------------------------------------------------------- messages

  get lang(): string {
    return (
      (this.g.locale ??
        this.grid.closest('[lang]')?.getAttribute('lang') ??
        (typeof document !== 'undefined'
          ? document.documentElement.lang
          : '') ??
        'en') ||
      'en'
    );
  }

  msg(key: string, vars: Record<string, string | number> = {}): string {
    const custom = { ...this.g.a11yMessages, ...this.g.announcementMessages };
    let template = custom[key] ?? this.grid.intl.resolve(key);
    if (template === undefined) {
      template = this.grid.intl.template(key);
      if (template === undefined) {
        this.warnOnce(
          `missing:${key}`,
          `missing message "${key}"; using the key`,
        );
        return key;
      }
      if (this.lang !== 'en' && Object.keys(custom).length)
        this.warnOnce(
          `fallback:${key}`,
          `no "${key}" message for locale "${this.lang}"; using English`,
        );
    }
    return treeFormat(template, vars, this.lang);
  }

  protected checkMessages(): void {
    // nothing to precompute; fallbacks warn on use
  }

  protected initialDone = false;

  protected lastMotion = '';

  protected sampled = false;
}
