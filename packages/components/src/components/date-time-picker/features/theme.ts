/**
 * The published theme options: appearance, size, density, colour scheme,
 * accent, and classes and styles by part.
 * Roadmap IDs: DATE-A18-F05, F06, F07, F08, F11, F12.
 */
import type { ReactiveController } from 'lit';
import { hasThemeOption } from '../date-time-picker-theme-loader.js';
import { adoptPartStyles, pickerParts } from '../plugins.js';
import { themeStyles } from '../theme-styles.js';
import { decorate, onAccent, THEME_TOKENS } from '../theme.js';
import type { WarDateTimePicker } from '../war-date-time-picker.js';

pickerParts.theme ??= { tokens: THEME_TOKENS, onAccent, decorate };

/**
 * Gives the theme styles to a picker that uses an option. They are adopted here
 * and not as class styles, so `unstyled` stays without them.
 */
export function createController(host: WarDateTimePicker): ReactiveController {
  return {
    hostUpdated(): void {
      if (host.unstyled || !hasThemeOption(host)) return;
      adoptPartStyles(host.renderRoot as ShadowRoot, themeStyles);
    },
  };
}
