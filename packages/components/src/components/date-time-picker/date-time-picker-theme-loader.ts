/** When the theme part of the picker is needed, and the wait for it. */
import { loadFeature } from '../../base/features.js';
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

/**
 * The load the first draw waits for, so a themed picker is not painted without
 * its look first; undefined when there is nothing to wait for.
 */
export function getThemeHold(
  host: DateTimePickerHost,
): Promise<unknown> | undefined {
  if (host.hasUpdated || !hasThemeOption(host)) return undefined;
  const { feature } = host as unknown as {
    feature(name: string): object | undefined;
  };
  if (feature.call(host, 'theme')) return undefined;
  return loadFeature(host, 'theme');
}
