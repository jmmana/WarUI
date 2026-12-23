import { toggleOutsideListener } from './fab-pointer.js';
import { applyTheme } from './fab-appearance.js';
import { syncSizeObserver } from './fab-resize.js';
import { setPaused, applyResume, shouldUpdate, updated } from './fab-lifecycle.js';
import { getEventLog, getDiagnostics, getState } from './fab-diagnostics.js';
import { type WarFabDiagnostics, type WarFabState } from './fab-types.js';
import { emitFab } from './fab-events.js';
import { type PropertyValues } from 'lit';
import { enumOr, WAR_SHAPES, WAR_TONES, WAR_APPEARANCES } from '../../base/variants.js';
import { FAB_MODES, FAB_SNAPS, FAB_POSITIONS } from './fab-placement.js';
import * as Placement from './features/placement.js';
import { FAB_SIZES, FAB_COLORS, TOOLTIP_PLACEMENTS } from './fab-constants.js';
import { createItems } from './fab-actions-loading.js';
import { DIAL_DIRECTIONS, DIAL_LAYOUTS } from './fab-dial.js';
import { getFreeSpaceDirection } from './fab-placement-state.js';
import { render } from './fab-render.js';
import { FabPlacementLocaleBase } from './fab-base-placement-locale.js';
import { getFabElement, getFabHost } from './fab-host.js';
import type { WarFab } from './war-fab.js';

let nextId = 0;

/** Holds the diagnostics, event emission, timing and element lifecycle of the FAB. */
export class FabRuntimeBase extends FabPlacementLocaleBase {
  private renders = 0;

  private renderMs = 0;

  private renderStart = 0;

  private readonly events: { type: string; detail: unknown }[] = [];

  private readonly uid = `war-fab-${++nextId}`;

  override connectedCallback(): void {
    super.connectedCallback();
    if (getFabHost(this).open) toggleOutsideListener(getFabHost(this), true);
    if (this.hasUpdated) {
      applyTheme(getFabHost(this));
      syncSizeObserver(getFabHost(this));
    }
  }

  /** Pauses rendering; changes are kept and drawn once by `resume()`. */
  pause(): void { setPaused(getFabHost(this)); }

  resume(): void { applyResume(getFabHost(this)); }

  /** Recent `war-*` events of this element, newest last (at most 20). */
  get eventLog(): readonly { type: string; detail: unknown }[] { return getEventLog(getFabHost(this)); }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.events.push({ type: `war-${name}`, detail });
    if (this.events.length > 20) this.events.shift();
    return super.emit(name, detail, options);
  }

  /** Local timings and configuration warnings. Nothing leaves the page. */
  diagnostics(): WarFabDiagnostics { return getDiagnostics(getFabHost(this)); }

  protected override shouldUpdate(): boolean { return shouldUpdate(getFabHost(this)); }

  /** @internal Fires a `war-*` event for the actions controller. */
  emitFab(name: string, detail: object): void { emitFab(getFabHost(this), name, detail); }

  /** A plain snapshot for tests and diagnostics. */
  getState(): WarFabState { return getState(getFabHost(this)); }

  protected override willUpdate(changed: PropertyValues<WarFab>): void {
    this.applyEnumDefaults(changed);
    this.renderStart = performance.now();
    if (changed.has('actions') || changed.has('loadActions')) {
      getFabHost(this).loaded = undefined;
      getFabHost(this).loading_ = 'idle';
      getFabHost(this).loadRun++;
    }
    const locale = getFabHost(this).localize.locale;
    const keys = [
      'actions',
      'context',
      'contexts',
      'loadActions',
      'adapter',
      'sortActions',
      'maxActions',
    ];
    if (
      keys.some((key) => (changed as Map<string, unknown>).has(key)) ||
      (getFabHost(this).sortActions && locale !== getFabHost(this).spokenLocale)
    )
      getFabHost(this).items = createItems(getFabHost(this));
    if (getFabHost(this).spokenLocale && locale !== getFabHost(this).spokenLocale)
      this.emit('locale-change', { locale });
    getFabHost(this).spokenLocale = locale;
    if (changed.has('permission') || changed.has('checkPermission'))
      getFabHost(this).work.checkPermission();
    if (!this.hasUpdated) getFabHost(this).work.restoreOpen();
    if (changed.has('dialDirection'))
      getFabHost(this).dialDirection = enumOr(getFabHost(this).dialDirection, DIAL_DIRECTIONS, 'up');
    if (changed.has('layout'))
      getFabHost(this).layout = enumOr(getFabHost(this).layout, DIAL_LAYOUTS, 'linear');
    if (changed.has('open') && !getFabHost(this).open && getFabHost(this).path.length) getFabHost(this).path = [];
    if (
      (changed.has('open') || changed.has('dialDirection')) &&
      getFabHost(this).open &&
      getFabHost(this).dialDirection === 'auto'
    )
      getFabHost(this).autoDirection = getFreeSpaceDirection(getFabHost(this));
    if (getFabHost(this).blocked && getFabHost(this).isTooltipOpen && getFabHost(this).disabled) getFabHost(this).closeTooltip();
  }

  /** Coerces the enumerated properties of the fab to their valid values. */
  private applyEnumDefaults(changed: PropertyValues<WarFab>) {
    if (changed.has('mode')) getFabHost(this).mode = enumOr(getFabHost(this).mode, FAB_MODES, 'fixed');
    if (changed.has('snap')) getFabHost(this).snap = enumOr(getFabHost(this).snap, FAB_SNAPS, 'edge');
    if (changed.has('position') && getFabHost(this).position !== undefined)
      getFabHost(this).position = enumOr(getFabHost(this).position, FAB_POSITIONS, undefined);
    getFabHost(this).placement ??=
      this.feature<typeof Placement>('placement')?.create(getFabElement(this));
    getFabHost(this).placement?.update(changed);
    if (changed.has('size')) getFabHost(this).size = enumOr(getFabHost(this).size, FAB_SIZES, 'md');
    if (changed.has('shape'))
      getFabHost(this).shape = enumOr(getFabHost(this).shape, WAR_SHAPES, 'circle');
    if (changed.has('color'))
      getFabHost(this).color = enumOr(getFabHost(this).color, FAB_COLORS, 'primary');
    if (changed.has('tone') && getFabHost(this).tone !== undefined)
      getFabHost(this).tone = enumOr(getFabHost(this).tone, WAR_TONES, undefined);
    if (changed.has('appearance') && getFabHost(this).appearance !== undefined)
      getFabHost(this).appearance = enumOr(getFabHost(this).appearance, WAR_APPEARANCES, undefined);
    if (changed.has('tooltipPlacement'))
      getFabHost(this).tooltipPlacement = enumOr(
        getFabHost(this).tooltipPlacement,
        TOOLTIP_PLACEMENTS,
        'top'
      );
  }

  protected override updated(changed: PropertyValues<WarFab>): void { updated(getFabHost(this), changed); }

  override render() { return render(getFabHost(this)); }
}
