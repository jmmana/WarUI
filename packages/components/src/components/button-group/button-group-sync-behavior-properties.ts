import type { ButtonGroupHost } from './button-group-host.js';
import type { PropertyValues } from 'lit';
import type { WarButtonGroup } from './war-button-group.js';
import { enumOr, clamp } from '../../base/variants.js';
import { ORIENTATIONS } from './button-group-constants.js';
import { MODES, INDICATORS } from './group-selection.js';
import {
  PATTERNS,
  PERSIST_STORAGES,
  clampPage,
} from './button-group-toolbar.js';
import { BUTTON_GROUP_SAMPLING_METHODS } from './button-group-reliability.js';
import { emitWarning } from './button-group-metrics.js';

/** Normalizes the behavior, sampling and size properties after a change. */
export function syncBehaviorProperties(
  host: ButtonGroupHost,
  changed: PropertyValues<WarButtonGroup>,
): void {
  if (changed.has('orientation')) {
    const raw = host.orientation;
    host.orientation = enumOr(host.orientation, ORIENTATIONS, 'horizontal');
    if (raw && raw !== host.orientation) {
      emitWarning(host, 
        `invalid orientation "${String(raw)}" fell back to "horizontal"`,
      );
    }
  }
  if (changed.has('mode')) {
    const raw = host.mode;
    host.mode = enumOr(host.mode, MODES, 'action');
    if (raw && raw !== host.mode) {
      emitWarning(host, `invalid mode "${String(raw)}" fell back to "action"`);
    }
  }
  if (changed.has('pattern')) {
    host.pattern = enumOr(host.pattern, PATTERNS, 'none');
  }
  handleHas(changed, host);
  if (changed.has('indicator')) {
    host.indicator = enumOr(host.indicator, INDICATORS, 'fill');
  }
  if (changed.has('sampling')) {
    const raw = host.sampling;
    host.sampling = enumOr(
      host.sampling,
      BUTTON_GROUP_SAMPLING_METHODS,
      'window',
    );
    if (raw && raw !== host.sampling) {
      emitWarning(host, 
        `invalid sampling "${String(raw)}" fell back to "window"`,
      );
    }
  }
}

/** Handles has for syncBehaviorProperties. */
function handleHas(changed: PropertyValues<WarButtonGroup>, host: ButtonGroupHost) {
  if (changed.has('persistStorage')) {
    host.persistStorage = enumOr(
      host.persistStorage,
      PERSIST_STORAGES,
      'local'
    );
  }
  if (changed.has('page')) {
    host.page = clampPage(Number(host.page), host.totalPages);
  }
  if (changed.has('totalPages')) {
    host.totalPages =
      Number.isFinite(Number(host.totalPages)) && Number(host.totalPages) >= 0
        ? Math.floor(Number(host.totalPages))
        : 1;
    host.page = clampPage(host.page, host.totalPages);
  }
  if (changed.has('siblingCount')) {
    host.siblingCount = clamp(Number(host.siblingCount), 0, 5, 1);
  }
  if (changed.has('toolbarPriority')) {
    const p = Number(host.toolbarPriority);
    host.toolbarPriority = Number.isFinite(p) ? p : 0;
  }
  if (changed.has('mode') &&
    (changed.get('mode') !== undefined ||
      host.hasAttribute('mode') ||
      host.mode !== 'action')) {
    host.modeExplicit = true;
  }
  if (changed.has('pattern') &&
    !host.modeExplicit &&
    !host.hasAttribute('mode')) {
    host.mode =
      host.pattern === 'format'
        ? 'multiple'
        : host.pattern === 'none'
          ? 'action'
          : 'single';
  }
}
