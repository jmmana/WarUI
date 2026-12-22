import type { PropertyDeclarations, PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { Item } from './select-model.js';
import { SelectOrder } from './select-order.js';
import {
  dedupe,
  diffItems,
  mapOptions,
  sourceKind,
  type WarSelectDataAdapter,
  type WarSelectDuplicatePolicy,
  type WarSelectMapOrder,
  type WarSelectObservable,
  type WarSelectReactivityAdapter,
  type WarSelectSource,
  type WarSelectSourceKind,
} from './select-data.js';

/** Internal layer of `war-select`: where the options come from. */
export abstract class SelectSource extends SelectOrder {
  static override properties: PropertyDeclarations = {
    source: { attribute: false },
    mapOrder: { attribute: 'map-order' },
    mapValueMode: { attribute: 'map-value-mode' },
    valueCoercion: { attribute: 'value-coercion' },
    coerceValue: { attribute: false },
    duplicatePolicy: { attribute: 'duplicate-policy' },
    orphanPolicy: { attribute: 'orphan-policy' },
    orphanFallbackValue: { attribute: false },
    optionsVersion: { type: Number, attribute: 'options-version' },
    reactivityAdapter: { attribute: false },
    dataAdapter: { attribute: false },
    diffMode: { attribute: 'diff-mode' },
    orphaned: { state: true },
  };

  /**
   * Instead of `options`: a `Map`, object, promise, observable or getter of
   * options.
   */
  declare source: WarSelectSource | undefined;
  /** Order of the options of a `Map` or object source. */
  declare mapOrder: WarSelectMapOrder | undefined;
  /** Whether the value of a `Map` option is its key or its entry. */
  declare mapValueMode: 'key' | 'entry' | undefined;
  /** How a value of another type matches: `loose` compares primitives as text. */
  declare valueCoercion: 'strict' | 'loose' | 'custom' | undefined;
  /** With `custom` coercion, applied to both sides before comparing. */
  declare coerceValue: ((value: unknown) => unknown) | undefined;
  declare duplicatePolicy: WarSelectDuplicatePolicy | undefined;
  /** What happens when new options no longer hold the selected value. */
  declare orphanPolicy: 'keep' | 'clear' | 'fallback' | undefined;
  declare orphanFallbackValue: unknown;
  /** Change it to read the same source again. */
  declare optionsVersion: number | undefined;
  declare reactivityAdapter: WarSelectReactivityAdapter | undefined;
  declare dataAdapter: WarSelectDataAdapter | undefined;
  /** Reports changes of the options through `war-options-change`. */
  declare diffMode: 'off' | 'counts' | 'full' | undefined;
  declare protected orphaned: boolean;

  private rows: readonly unknown[] = [];
  private release: (() => void) | undefined;
  private kind: WarSelectSourceKind = 'array';
  private generation = 0;
  private earlier: readonly Item[] = [];
  private diffed: readonly unknown[] | undefined;

  protected override get coercing(): boolean {
    return (
      this.valueCoercion === 'loose' ||
      (this.valueCoercion === 'custom' && Boolean(this.coerceValue))
    );
  }

  protected override coerced(a: unknown, b: unknown): boolean {
    if (!this.coercing || a === undefined || b === undefined) return false;
    if (a === null || b === null) return false;
    if (this.valueCoercion === 'custom')
      return Object.is(this.coerceValue!(a), this.coerceValue!(b));
    const text = (v: unknown) =>
      ['string', 'number', 'boolean', 'bigint'].includes(typeof v)
        ? `${v as string}`
        : undefined;
    return text(a) !== undefined && text(a) === text(b);
  }

  /** The options as a list, whatever kind of source `options` is. @exception default-path */
  protected get sourceList(): readonly unknown[] {
    return this.rows;
  }

  /** Reads the source again, after changing it in place. */
  refreshOptions(): void {
    this.attachSource();
    this.requestUpdate();
  }

  /** Detach source. @exception default-path */
  private detachSource(): void {
    this.generation++;
    this.release?.();
    this.release = undefined;
  }

  /** Attach source. @exception default-path */
  private attachSource(): void {
    this.detachSource();
    const options: unknown = this.source ?? this.options;
    const previous = this.kind;
    const kind = this.dataAdapter ? 'adapter' : sourceKind(options);
    this.kind = kind;
    if (this.hasUpdated && previous !== kind)
      this.emit('source-change', { previous, kind });
    const { turn, take, fail } = this.createSourceHandlers();
    if (kind === 'adapter') return this.adapt(this.dataAdapter!);
    if (kind === 'array')
      this.rows = (options as readonly unknown[] | undefined) ?? [];
    else if (kind === 'map')
      this.rows = mapOptions(options, this.mapOrder, this.mapValueMode);
    else if (kind === 'promise') {
      this.pending = true;
      void (options as PromiseLike<unknown>).then((next) => {
        if (turn === this.generation) this.pending = false;
        take(next);
      }, fail);
    } else if (kind === 'observable') {
      const handle = (options as WarSelectObservable).subscribe({
        next: take,
        error: fail,
        complete: () => undefined,
      });
      this.release =
        typeof handle === 'function' ? handle : () => handle.unsubscribe();
    } else {
      const getter = options as () => unknown;
      const run = () => {
        try {
          take(getter());
        } catch (error) {
          fail(error);
        }
      };
      run();
      this.release = this.reactivityAdapter?.track(getter, run);
    }
  }

  /** Creates the handlers that take rows or report errors for the current source. @exception default-path */
  private createSourceHandlers() {
    const turn = this.generation;
    const take = (next: unknown) => {
      if (turn !== this.generation) return;
      // A copy tells an in-place change apart from the list seen before.
      this.rows = Array.isArray(next) ? [...(next as unknown[])] : [];
      this.requestUpdate();
    };
    const fail = (error: unknown) => {
      if (turn !== this.generation) return;
      this.pending = false;
      this.emit('source-error', { error, message: String(error) });
    };
    return { turn, take, fail };
  }

  private adapt(adapter: WarSelectDataAdapter): void {
    if (Array.isArray(this.options) && this.options.length)
      devWarn('war-select', 'set either options or dataAdapter, not both.');
    this.rows = [];
    this.loader = async (query, { signal }) => {
      const raw: unknown = await adapter.load({ query, signal });
      return adapter.map ? adapter.map(raw) : (raw as readonly unknown[]);
    };
    if (adapter.resolve)
      this.resolveValue = async (value) => (await adapter.resolve!([value]))[0];
    this.release = () => {
      this.loader = undefined;
      if (adapter.resolve) this.resolveValue = undefined;
    };
  }

  /** Applies the duplicate policy; `throw` reports and shows nothing. @exception default-path */
  protected unique(items: Item[]): Item[] {
    const policy = this.duplicatePolicy;
    if (!policy || policy === 'warn') return items;
    try {
      return dedupe(items, policy, this.equal).items;
    } catch (error) {
      queueMicrotask(() =>
        this.emit('source-error', { error, message: String(error) }),
      );
      return [];
    }
  }

  /** Applies the orphan policy and reports the difference of new options. @exception default-path */
  protected settleSource(): void {
    const items = this.items;
    const had = this.earlier;
    this.earlier = items;
    const values = this.multiple ? this.list : [this.getValue()];
    const has = (list: readonly Item[], value: unknown) =>
      list.some((item) => this.equal(item.value, value));
    if (!this.orphanPolicy || this.loader) return;
    const gone = values.filter((v) => has(had, v) && !has(items, v));
    if (this.orphaned)
      this.orphaned = values.some((value) => !has(items, value));
    if (!gone.length) return;
    const policy = this.orphanPolicy;
    this.emit('selection-orphaned', { values: gone, policy });
    if (policy === 'keep') {
      this.orphaned = true;
      return;
    }
    const fallback =
      policy === 'fallback' && has(items, this.orphanFallbackValue)
        ? this.orphanFallbackValue
        : this.clearValue;
    const rest = this.list.filter((v) => !gone.includes(v));
    const next = !this.multiple
      ? fallback
      : fallback === this.clearValue
        ? rest
        : [...new Set([...rest, fallback])];
    this.commit(next, 'orphaned', 'programmatic');
  }

  /** Lit pre-update callback. @exception default-path */
  protected override willUpdate(changed: PropertyValues): void {
    if (
      [
        'options',
        'source',
        'dataAdapter',
        'optionsVersion',
        'reactivityAdapter',
        'mapOrder',
        'mapValueMode',
      ].some((name) => changed.has(name))
    )
      this.attachSource();
    super.willUpdate(changed);
  }

  /** Lit post-update callback. @exception default-path */
  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const mode = this.diffMode;
    if (!mode || mode === 'off' || this.diffed === this.rows) return;
    const previous = this.diffed ? this.lastItems : [];
    this.diffed = this.rows;
    const diff = diffItems(previous, this.items);
    this.lastItems = this.items;
    if (!Object.values(diff).some((list: unknown[]) => list.length)) return;
    this.emit(
      'options-change',
      mode === 'full'
        ? diff
        : Object.fromEntries(
            Object.entries(diff).map(([k, v]) => [k, (v as unknown[]).length]),
          ),
    );
  }

  private lastItems: readonly Item[] = [];

  /** Custom element connect callback. @exception default-path */
  override connectedCallback(): void {
    super.connectedCallback();
    // Subscriptions end with the element and start again when it returns.
    if (this.hasUpdated) this.refreshOptions();
  }

  /** Custom element disconnect callback. @exception default-path */
  override disconnectedCallback(): void {
    if (this.kind !== 'array') this.detachSource();
    super.disconnectedCallback();
  }
}
