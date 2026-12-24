import { getPanelModule } from './date-time-picker-panel-loader.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { PropertyValues } from 'lit';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import { handleSelectedDay } from './date-time-picker-day-selection.js';
import { syncTimeSlots } from './date-time-picker-time-panel.js';
import { handleTimeCheckKey } from './date-time-picker-time-limits.js';
import { syncLinked } from './date-time-picker-linked-ranges.js';
import { syncRelativeTimer } from './date-time-picker-relative-dates.js';



/** Runs the async day and time checks and reflects their busy state. */
export function syncAsyncChecks(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  host.asyncCheck.run(handleSelectedDay(host), host.asyncValidator);
  syncTimeSlots(host, changed);
  host.timeCheck.run(
    host.mode === 'date' ? null : handleTimeCheckKey(host),
    host.asyncTimeValidator,
    host.asyncDebounce,
  );
  if (host.timeCheck.pending) host.setAttribute('aria-busy', 'true');
  else host.removeAttribute('aria-busy');
  syncLinked(host, changed);
  syncRelativeTimer(host, changed);
  host.toggleAttribute('data-validating', host.asyncCheck.pending);
}

/** Repositions the open popup when a placement property changed. */
export function syncPopupPlacement(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  if (
    host.popup?.isOpen &&
    [
      'placement',
      'flip',
      'fallbackPlacements',
      'flipStrategy',
      'shift',
      'limitShift',
      'collisionBoundary',
      'collisionPadding',
    ].some((name) => changed.has(name as never))
  )
    host.popup?.update();
}

/** Applies the focus ring size properties as custom properties. */
export function syncFocusRing(host: DateTimePickerHost): void {
  for (const [name, value] of [
    ['--war-dtp-focus-width', host.focusRingWidth],
    ['--war-dtp-focus-offset', host.focusRingOffset],
  ] as const)
    if (value === undefined) {
      // Only undo what the property set; a token the page set inline stays.
      if (host.focusRingApplied.delete(name)) host.style.removeProperty(name);
    } else {
      host.focusRingApplied.add(name);
      host.style.setProperty(name, `${value}px`);
    }
}

/** Moves focus to the pending segment or cell after a render. */
export function focusPendingTargets(host: DateTimePickerHost): void {
  if (host.pendingSegmentFocus) {
    host.pendingSegmentFocus = false;
    host.renderRoot
      .querySelector<HTMLElement>('[part~=segment][data-active]')
      ?.focus();
  }
  if (host.pendingFocus) {
    const cell = host.renderRoot.querySelector<HTMLElement>('[data-cell][tabindex="0"]');
    // A first opening renders before its panel has loaded: ask again then.
    if (!cell && host.open && !getPanelModule(host)) return;
    host.pendingFocus = false;
    cell?.focus();
  }
}
