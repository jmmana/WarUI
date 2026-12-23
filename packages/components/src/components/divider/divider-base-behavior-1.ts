import { LiveRegionController } from '../../controllers/live-region.js';
import { type WarDividerItem } from './divider-types.js';
import { FrameMeter, LazyFeature, observeVisible, type WarDividerFrameReport, type WarDividerDiagnostics } from './reliability.js';
import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { perf, diagnostics, getState, eventLog, destroy } from './divider-diagnostics.js';
import { getDividerHost } from './divider-host.js';
import { logEvent } from '../../base/event-log.js';
import { error, errorState, retry, loadProvided, fail, updateItems } from './divider-data.js';
import { WarElement } from '../../base/war-element.js';

/** Behavior group 1 of the divider. */
export class DividerBaseBehavior1 extends WarElement {
  protected siblingObserver: MutationObserver | undefined;

  protected internals: ElementInternals | undefined;

  protected readonly live = new LiveRegionController(this, { debounce: 0 });

  protected queue: string[] = [];

  protected queueTimer: number | undefined;

  protected queuedItems: readonly (string | WarDividerItem)[] | undefined;

  protected readonly meter = new FrameMeter();

  protected diagRenders = 0;

  protected diagWarnings: string[] = [];

  protected readonly log: { name: string; detail: unknown; at: number }[] = [];

  protected logCount = 0;

  protected attempt = 0;

  protected providedLoaded = false;

  protected pendingFailure: { error: unknown } | undefined;

  protected lastGood: WarDividerItem[] = [];

  protected readonly exporter = new LazyFeature(
    () => import('./export-state.js'),
    (state) => {
      this.featureState = state;
      this.setAttribute('feature-state', state);
      this.emit('divider-feature-state', { feature: 'export', state });
    },
  );

  /** State of the lazily loaded export feature. */
  featureState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';

  protected initialised = false;

  protected announceBase: Record<string, string> = {};

  protected describeBase: Record<string, string> = {};

  protected authorLabel: string | null = null;

  protected lastWritten: string | null = null;

  protected nameStripped = false;

  protected resolvedName = '';

  protected warnedName = false;

  protected hadFocus = false;

  protected lastLoading = false;

  protected observer: IntersectionObserver | undefined;

  protected readonly catalog = new Messages();

  protected readonly i18n = new LocalizeController(this, this.catalog);

  protected lastLocale: string | undefined;

  protected langOwned = false;

  protected autoRole = false;

  protected autoTabindex = false;

  protected baseOrientation: string | undefined;

  protected queries = new Map<number, MediaQueryList>();

  protected queryKey = '';

  protected drag:
    | { pointer: number; start: number; origin: number; size: number }
    | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    this.autoRole = !this.hasAttribute('role');
    if (this.autoRole) this.setAttribute('role', 'separator');
    this.autoTabindex = !this.hasAttribute('tabindex');
    this.disposables.add(() => {
      this.attempt += 1;
      getDividerHost(this).clock.clearTimeout(this.queueTimer);
      this.queueTimer = undefined;
      this.queue = [];
      getDividerHost(this).hideTooltip();
    });
    try {
      this.internals ??= this.attachInternals();
    } catch {
      this.internals = undefined;
    }
    getDividerHost(this).pixelRatio = this.ownerDocument.defaultView?.devicePixelRatio || 1;
    this.disposables.add(() => getDividerHost(this).stopObserving());
    this.disposables.add(() => getDividerHost(this).closeQueries());
    this.queryKey = '';
    this.requestUpdate();
    this.disposables.add(() => this.siblingObserver?.disconnect());
    getDividerHost(this).observeContainer();
    if (getDividerHost(this).lazyParts && !getDividerHost(this).partsReady)
      this.disposables.add(
        observeVisible(this, () => {
          getDividerHost(this).partsReady = true;
        }),
      );
    if (!getDividerHost(this).lazy) void this.exporter.load();
  }

  /** Timing of recent updates against the frame budget. */
  get perf(): WarDividerFrameReport { return perf(getDividerHost(this)); }

  protected override performUpdate(): void {
    const started = getDividerHost(this).clock.now();
    super.performUpdate();
    const took = getDividerHost(this).clock.now() - started;
    this.meter.budget = FrameMeter.validBudget(getDividerHost(this).renderBudget);
    this.meter.record(took);
    if (getDividerHost(this).diagnose) {
      this.diagRenders += 1;
      if (took > this.meter.budget && this.diagWarnings.length < 20)
        this.diagWarnings.push(
          `update took ${took.toFixed(1)} ms, over the ${this.meter.budget} ms budget`,
        );
    }
  }

  /** Local timings and warnings. Disabled unless `diagnose` is set; nothing is ever sent anywhere. */
  diagnostics(): WarDividerDiagnostics { return diagnostics(getDividerHost(this)); }

  /** Complete snapshot of the public state, for tests and diagnostics. */
  getState(): Readonly<Record<string, unknown>> { return getState(getDividerHost(this)); }

  /** Recent events, newest last. Recorded only while `testHooks` is on. */
  get eventLog(): readonly { name: string; detail: unknown; at: number }[] { return eventLog(getDividerHost(this)); }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.logCount += 1;
    if (getDividerHost(this).testHooks) logEvent(this.log, name, detail, this.logCount, 'name');
    return super.emit(name, detail, options);
  }

  /** Release everything now and remove the element. Focus moves to the parent. Safe to call twice. */
  destroy(): void { destroy(getDividerHost(this)); }

  /** Last error from the items provider or the label formatter. */
  get error(): Error | undefined { return error(getDividerHost(this)); }

  /** `error` while the last attempt failed, otherwise `none`. */
  get errorState(): 'none' | 'error' { return errorState(getDividerHost(this)); }

  /** Try again after a failure. Resolves true when the provider and formatter now work. */
  async retry(): Promise<boolean> { return retry(getDividerHost(this)); }

  protected async loadProvided(): Promise<boolean> { return loadProvided(getDividerHost(this)); }

  protected fail(error: unknown): void { fail(getDividerHost(this), error); }

  /** Replace the items, or queue them while paused. Only the changed parts render. */
  updateItems(items: readonly (string | WarDividerItem)[]): void { updateItems(getDividerHost(this), items); }
}
