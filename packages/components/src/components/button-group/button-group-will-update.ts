import type { PropertyValues } from 'lit';
import type { ButtonGroupHost } from './button-group-host.js';
import { syncBehaviorProperties } from './button-group-sync-behavior-properties.js';
import { syncLayoutProperties } from './button-group-sync-layout-properties.js';
import { syncThemeProperties } from './button-group-sync-theme-properties.js';
import type { WarButtonGroup } from './war-button-group.js';
import { getActiveClock } from './button-group-metrics.js';
import { syncTheme } from './button-group-theme-sync.js';

/** Executes willUpdate for WarButtonGroup. */
export function willUpdate(
  host: ButtonGroupHost,
  changed: PropertyValues<WarButtonGroup>,
): void {
  host.renderStart = getActiveClock(host).now();
  if (host.pausedKeys.size > 0) {
    const map = changed as Map<PropertyKey, unknown>;
    for (const key of host.pausedKeys) {
      if (!map.has(key)) map.set(key, undefined);
    }
    host.pausedKeys.clear();
  }
  syncBehaviorProperties(host, changed);
  syncLayoutProperties(host, changed);
  syncThemeProperties(host, changed);
  syncTheme(host);
}
