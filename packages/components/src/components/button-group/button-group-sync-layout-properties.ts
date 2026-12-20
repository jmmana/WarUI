import type { ButtonGroupHost } from './button-group-host.js';
import type { PropertyValues } from 'lit';
import type { WarButtonGroup } from './war-button-group.js';
import { enumOr, WAR_TONES } from '../../base/variants.js';
import { BUTTON_GROUP_RESIZE_MODES } from './button-group-reliability.js';
import { GAPS, SIZES, VARIANTS } from './button-group-constants.js';

/** Normalizes the defaults, layout and appearance properties after a change. */
export function syncLayoutProperties(
  host: ButtonGroupHost,
  changed: PropertyValues<WarButtonGroup>,
): void {
  if (changed.has('resizeMode')) {
    const raw = host.resizeMode;
    host.resizeMode = enumOr(
      host.resizeMode,
      BUTTON_GROUP_RESIZE_MODES,
      'observe',
    );
    if (raw && raw !== host.resizeMode) {
      host.recordWarning(
        `invalid resize-mode "${String(raw)}" fell back to "observe"`,
      );
    }
  }
  if (changed.has('maxPoints')) {
    const n = Math.trunc(Number(host.maxPoints));
    host.maxPoints = Number.isFinite(n) && n > 0 ? n : 0;
  }
  if (changed.has('windowOffset')) {
    const n = Math.trunc(Number(host.windowOffset));
    host.windowOffset = Number.isFinite(n) && n > 0 ? n : 0;
  }
  handleHasForSyncLayoutProperties(changed, host);
  if (changed.has('gap')) host.gap = enumOr(host.gap, GAPS, undefined);
  if (changed.has('size')) host.size = enumOr(host.size, SIZES, undefined);
  if (changed.has('variant')) {
    host.variant = enumOr(host.variant, VARIANTS, undefined);
  }
  if (changed.has('tone')) host.tone = enumOr(host.tone, WAR_TONES, undefined);
}

/** Handles has for sync layout properties for syncLayoutProperties. */
function handleHasForSyncLayoutProperties(changed: PropertyValues<WarButtonGroup>, host: ButtonGroupHost) {
  if (changed.has('minSize')) {
    const n = Number(host.minSize);
    host.minSize = Number.isFinite(n) && n > 0 ? n : 0;
  }
  if (changed.has('options') ||
    changed.has('optionFields') ||
    changed.has('pattern') ||
    changed.has('page') ||
    changed.has('totalPages') ||
    changed.has('siblingCount') ||
    !host.defaultsApplied) {
    host.syncManagedOptions();
  }
  if (!host.defaultsApplied) {
    host.defaultsApplied = true;
    const given = host.value !== undefined || host.values !== undefined;
    host.initial = given ? host.fromProps() : [];
    host.selected = given ? host.initial : host.defaultList();
    host.restorePersisted();
  } else if (changed.has('value') ||
    changed.has('values') ||
    changed.has('mode')) {
    host.selected = host.fromProps();
  } else if (changed.has('persistKey') || changed.has('persistStorage')) {
    host.persistedLoaded = false;
    host.restorePersisted();
  }
  if (host.pattern === 'pager' && changed.has('page') && host.totalPages > 0) {
    host.selected = [host.page];
    host.value = host.page;
  }
  if (host.pattern === 'range' &&
    (changed.has('rangeStart') ||
      changed.has('rangeEnd') ||
      changed.has('value') ||
      changed.has('pattern'))) {
    host.syncRangeValidity();
  }
}
