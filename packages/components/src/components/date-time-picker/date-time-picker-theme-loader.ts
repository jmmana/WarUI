/** When the theme part of the picker is needed, and the wait for it. */
import { featureModule, loadFeature } from '../../base/features.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';

/** The theme options; setting any of them loads the `theme` part. */
export const THEME_OPTIONS = {
  appearance: undefined,
  size: undefined,
  density: undefined,
  colorScheme: undefined,
  accent: undefined,
  noAnimation: undefined,
  classNames: undefined,
  slotStyles: undefined,
} as const;

/** Whether one of the theme options is set. */
export function hasThemeOption(host: object): boolean {
  const values = host as Record<string, unknown>;
  return Object.keys(THEME_OPTIONS).some((name) => values[name] !== undefined);
}

/** Returns the load of the direction part, when CSS alone would draw the wrong way first. */
function getDirectionHold(host: DateTimePickerHost): Promise<unknown> | undefined {
  const element = host as unknown as HTMLElement;
  if (host.directionSource !== 'locale' && element.getAttribute('dir') !== 'auto') return undefined;
  return featureModule(host, 'direction') ? undefined : loadFeature(host, 'direction');
}

/**
 * The load the first draw waits for, so a picker is not painted without its
 * theme or in the wrong direction first; undefined when there is nothing to wait for.
 */
export function getThemeHold(
  host: DateTimePickerHost,
): Promise<unknown> | undefined {
  if (host.hasUpdated) return undefined;
  const direction = getDirectionHold(host);
  if (!hasThemeOption(host) || featureModule(host, 'theme')) return direction;
  const theme = loadFeature(host, 'theme');
  return direction ? Promise.all([theme, direction]) : theme;
}
