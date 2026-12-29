import { isoDay } from './day-rules.js';
import { featureModule } from '../../base/features.js';
import { handleKeyBindingWarnings } from './keymap-warnings.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { PropertyValues } from 'lit';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import { handleNowWall } from './date-time-picker-formatting.js';
import { loadMeta } from './date-time-picker-day-meta.js';
import { resolveRelative } from './date-time-picker-relative-dates.js';
import { loadPack } from './date-time-picker-locale.js';
import { handleReadUrl } from './date-time-picker-url-state.js';
import { syncMobile, syncTheme } from './date-time-picker-theme.js';
import { getPanelModule, syncPanelLoad, syncPanelPending } from './date-time-picker-panel-loader.js';
import { loadMonth } from './date-time-picker-month-navigation.js';
import { syncForm } from './date-time-picker-form-state.js';
import { handleReportContext } from './date-time-picker-availability.js';
import { handleAnchorElement, syncDirectionObserver, syncPopupBox, syncPopupOptions, syncScrollPolicy } from './date-time-picker-popup-position.js';
import { handleReportOpen, syncMedia, syncOverlays } from './date-time-picker-popup.js';
import { handleReportComparison } from './date-time-picker-comparison.js';
import { loadPresetState } from './date-time-picker-presets.js';
import { handleResetView } from './date-time-picker-periods.js';
import { syncPanels } from './date-time-picker-month-panels.js';
import { createModel } from './date-time-picker-model.js';
import { getPendingSwitch, handleModeSwitch } from './date-time-picker-mode-switch.js';
import { handleCheckConfiguration } from './date-time-picker-constraints.js';

import { applyValueDefaults, resolveChangedMode, applyModel, applyViewOnConfigChange, applyRangeToGranularity, isJustOpened, emitRangeControlSwitch, syncPresetBreakpoint } from './date-time-picker-update-prepare.js';
import { focusPendingTargets, syncAsyncChecks, syncFocusRing, syncPopupPlacement } from './date-time-picker-update-sync.js';

/** Executes scheduleRollover for WarDateTimePicker. */
export function handleScheduleRollover(host: DateTimePickerHost): void {
  clearTimeout(host.rolloverTimer);
  const wait =
    86_400_000 - (((handleNowWall(host) % 86_400_000) + 86_400_000) % 86_400_000);
  host.rolloverTimer = setTimeout(() => {
    host.requestUpdate();
    handleScheduleRollover(host);
  }, wait + 50);
}

/** Watches the anchor, editor mode, layout, clock view and zone changes. */
function syncUpdatedWatchers(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  if (changed.has('open') || changed.has('whenAnchorHidden'))
    handleWatchAnchor(host);
  if (
    changed.has('editorMode') &&
    host.editorMode &&
    host.openOnEditStart !== false &&
    !host.open
  )
    host.show();
  if (
    changed.has('popupLayout') ||
    changed.has('mobileMode') ||
    changed.has('responsiveBreakpoint') ||
    host.dataset['layout'] === undefined
  )
    syncLayout(host);
  if (changed.has('clockView') && host.clockView)
    host.timePanelPart?.setUnit(host.clockView);
  if (
    changed.has('displayTimeZone') &&
    changed.get('displayTimeZone') !== undefined
  )
    host.zones?.changed(changed.get('displayTimeZone'));
}

/** Says that the active day moved, once per render. */
function syncActiveDate(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  // The first cursor is set from nothing: that is not a move.
  const before = changed.get('cursor' as never) as number | undefined;
  if (before && isoDay(before) !== isoDay(host.cursor))
    host.emit('active-date-change', { activeDate: new Date(host.cursor) });
}

/** Executes updated for WarDateTimePicker. */
export function handleUpdated(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  loadMeta(host);
  syncActiveDate(host, changed);
  syncUpdatedWatchers(host, changed);
  syncAsyncChecks(host, changed);
  loadPack(host);
  handleReadUrl(host);
  resolveRelative(host);
  syncMobile(host);
  syncTheme(host);
  getPanelModule(host)?.handleCenterWheel(host);
  loadMonth(host);
  syncForm(host);
  handleReportContext(host);
  syncPopupOptions(host);
  syncPopupPlacement(host, changed);
  syncOverlays(host);
  syncScrollPolicy(host);
  syncPopupBox(host);
  handleReportComparison(host);
  syncDirectionObserver(host);
  host.toggleAttribute('data-bidi-isolation', host.bidiIsolation === true || host.bidiIsolation === 'on');
  syncFocusRing(host);
  handleReportOpen(host);
  syncPanelLoad(host);
  focusPendingTargets(host);
  featureModule<typeof import('./features/announcer.js')>(host, 'announcer')?.handleViewTitle(host);
  featureModule<typeof import('./features/modal-popup.js')>(host, 'modal')?.syncModalPopup(host);
}

/** Executes willUpdate for WarDateTimePicker. */
export function handleWillUpdate(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  syncPanelPending(host);
  if (changed.has('live' as never))
    featureModule<typeof import('./features/announcer.js')>(host, 'announcer')?.handleSpeech(host);
  const switching = getPendingSwitch(host, changed);
  if (changed.has('keyBindings')) handleKeyBindingWarnings(host);
  if (changed.has('presetStorage')) loadPresetState(host);
  if (changed.has('minRelative') || changed.has('maxRelative'))
    host.reevaluateBounds();
  syncPresetBreakpoint(host, changed);
  applyRangeToGranularity(host, changed);
  emitRangeControlSwitch(host, changed);
  syncPanels(host);
  if (changed.has('mobileBreakpoint') || changed.has('mobileQuery'))
    if (host.isConnected) syncMedia(host);
  applyValueDefaults(host, changed);
  if (changed.has('loadUnavailable' as never)) host.availability.clear();
  if (!host.model) {
    host.model = createModel(host);
    host.lastMode = host.mode;
    isJustOpened(host);
    handleResetView(host);
    handleCheckConfiguration(host);
    return;
  }
  applyModel(host, changed);
  syncPopupOptions(host);
  resolveChangedMode(host);
  applyViewOnConfigChange(host, changed);
  if (switching) handleModeSwitch(host, switching);
}

/** Handles onLayoutChange callback for WarDateTimePicker. */
export function handleLayoutChange(host: DateTimePickerHost): void {
  applyLayout(host);
}

/** Executes applyLayout for WarDateTimePicker. */
export function applyLayout(host: DateTimePickerHost): void {
  const narrow = !!host.layoutQuery?.matches;
  const asked = host.mobileMode === 'sheet' ? 'sheet' : host.mobileMode === 'popup' ? 'anchored' : host.popupLayout;
  const sheet = asked === 'sheet' || ((asked === 'auto' || asked === undefined) && narrow);
  const layout = sheet ? 'sheet' : 'anchored';
  if (host.dataset['layout'] !== layout) host.dataset['layout'] = layout;
}

/** Executes syncLayout for WarDateTimePicker. */
export function syncLayout(host: DateTimePickerHost): void {
  const text = `(max-width: ${host.responsiveBreakpoint ?? 480}px)`;
  if (text !== host.layoutQueryText) {
    host.layoutQuery?.removeEventListener('change', host.onLayoutChange);
    host.layoutQueryText = text;
    host.layoutQuery = globalThis.matchMedia?.(text);
    host.layoutQuery?.addEventListener('change', host.onLayoutChange);
  }
  applyLayout(host);
}

/** Executes watchAnchor for WarDateTimePicker. */
export function handleWatchAnchor(host: DateTimePickerHost): void {
  host.anchorWatch?.disconnect();
  host.anchorWatch = undefined;
  if (!host.open || host.whenAnchorHidden !== 'close') return;
  const anchor = handleAnchorElement(host);
  if (!anchor || typeof IntersectionObserver === 'undefined') return;
  host.anchorWatch = new IntersectionObserver((entries) => {
    if (entries.some((e) => !e.isIntersecting)) {
      host.emit('anchor-hidden', {});
      host.hide({ reason: 'anchor-hidden' });
    }
  });
  host.anchorWatch.observe(anchor);
}
