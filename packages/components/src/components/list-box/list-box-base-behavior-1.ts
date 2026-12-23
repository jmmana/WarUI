import { LocalizeController } from '../../controllers/localize-controller.js';
import { catalog } from './list-box-constants.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { type Snapshot, type WarListBoxItemTemplate, type WarListBoxSource } from './list-box-types.js';
import { type WarListBoxInput, type WarListBoxEntry, type WarListBoxItem, type WarListBoxMatchOptions } from './list-box-model.js';
import { source, entries, entry, selectedItems, groupOf, shown, enabled, locked, navigable } from './list-box-entries.js';
import { getListBoxHost } from './list-box-host.js';
import { matching, score } from './list-box-search.js';
import { language, text, format, digits, describe, describeChanges, speak } from './list-box-locale.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { dirty, markPristine, errors, checkValidity } from './list-box-validation.js';
import { now, send, fail, retry, later } from './list-box-state.js';
import { apply, descendants, toggle, selectRange, select, deselect, selectAll } from './list-box-selection.js';
import { WarElement } from '../../base/war-element.js';

/** Behavior group 1 of the list-box. */
export class ListBoxBaseBehavior1 extends WarElement {
  /** Last 50 events of this element, for tests and debugging. */
  readonly eventLog: { type: string; at: number; detail: unknown }[] = [];

  protected readonly internals =
    typeof this.attachInternals === 'function' ? this.attachInternals() : null;

  protected readonly localize = new LocalizeController(this, catalog);

  protected readonly live = new LiveRegionController(this);

  protected readonly uid = `lb${Math.random().toString(36).slice(2, 8)}`;

  protected activeValue: string | null = null;

  protected anchor: string | null = null;

  protected initial: string[] | null = null;

  protected touched = false;

  protected disabledByForm = false;

  protected collapsed = new Set<string>();

  protected facetsOn = new Set<string>();

  protected recentValues: string[] = [];

  protected searches: string[] = [];

  protected undoStack: Snapshot[] = [];

  protected redoStack: Snapshot[] = [];

  protected editing: string | null = null;

  protected menuOpen = false;

  protected tooltipFor: string | null = null;

  protected dismissedTooltip = false;

  protected remote: readonly WarListBoxInput[] | null = null;

  protected busy = false;

  protected thrown = '';

  protected blocked = '';

  protected typed = '';

  protected matchIndex = 0;

  protected pages = 1;

  protected scrollTopValue = 0;

  protected timers = new Map<string, ReturnType<typeof setTimeout>>();

  protected request = 0;

  protected renders = 0;

  protected lastRenderMs = 0;

  protected renderStart = 0;

  protected visible = true;

  protected narrow = false;

  protected lazyRequested = false;

  protected lazyTemplate: WarListBoxItemTemplate | null = null;

  protected entriesCache: {
    items: readonly WarListBoxInput[];
    key: string;
    entries: WarListBoxEntry[];
  } | null = null;

  protected get source(): readonly WarListBoxInput[] { return source(getListBoxHost(this)); }

  /** Every item, flattened, in source order. */
  get entries(): WarListBoxEntry[] { return entries(getListBoxHost(this)); }

  protected entry(value: string | null): WarListBoxEntry | undefined { return entry(getListBoxHost(this), value); }

  get selectedItems(): WarListBoxItem[] { return selectedItems(getListBoxHost(this)); }

  protected get matching(): WarListBoxMatchOptions { return matching(getListBoxHost(this)); }

  protected score(entry: WarListBoxEntry, query: string): number { return score(getListBoxHost(this), entry, query); }

  protected groupOf(entry: WarListBoxEntry): string { return groupOf(getListBoxHost(this), entry); }

  /** Entries that pass search, facets, nesting and paging, in display order. */
  get shown(): WarListBoxEntry[] { return shown(getListBoxHost(this)); }

  protected enabled(entry: WarListBoxEntry | undefined): boolean { return enabled(getListBoxHost(this), entry); }

  protected get locked(): boolean { return locked(getListBoxHost(this)); }

  protected get navigable(): WarListBoxEntry[] { return navigable(getListBoxHost(this)); }

  protected get language(): string { return language(getListBoxHost(this)); }

  protected text(key: string, values: MessageValues = {}): string { return text(getListBoxHost(this), key, values); }

  /** Formats numbers, `Date`s and `{ date }` values with the list's locale. */
  format(value: unknown): string { return format(getListBoxHost(this), value); }

  protected digits(count: number): string { return digits(getListBoxHost(this), count); }

  /** The list and its selection as text. */
  describe(): string { return describe(getListBoxHost(this)); }

  /** What changed in the selection since `markPristine()`. */
  describeChanges(): string { return describeChanges(getListBoxHost(this)); }

  get dirty(): boolean { return dirty(getListBoxHost(this)); }

  markPristine(): void { markPristine(getListBoxHost(this)); }

  get errors(): string[] { return errors(getListBoxHost(this)); }

  checkValidity(): boolean { return checkValidity(getListBoxHost(this)); }

  protected now(): number { return now(getListBoxHost(this)); }

  protected send(name: string, detail: unknown, cancelable = false): boolean { return send(getListBoxHost(this), name, detail, cancelable); }

  protected fail(error: unknown): void { fail(getListBoxHost(this), error); }

  /** Clears an error state and loads again. */
  retry(): void { retry(getListBoxHost(this)); }

  protected speak(message: string, level: 'minimal' | 'normal' | 'verbose' = 'normal',): void { speak(getListBoxHost(this), message, level); }

  protected later(key: string, run: () => void, ms: number): void { later(getListBoxHost(this), key, run, ms); }

  protected apply(next: string[], source: WarListBoxSource): boolean { return apply(getListBoxHost(this), next, source); }

  protected descendants(value: string): string[] { return descendants(getListBoxHost(this), value); }

  protected toggle(value: string, source: WarListBoxSource): void { toggle(getListBoxHost(this), value, source); }

  protected selectRange(to: string, source: WarListBoxSource): void { selectRange(getListBoxHost(this), to, source); }

  select(value: string): void { select(getListBoxHost(this), value); }

  deselect(value: string): void { deselect(getListBoxHost(this), value); }

  selectAll(source: WarListBoxSource = 'api'): void { selectAll(getListBoxHost(this), source); }
}
