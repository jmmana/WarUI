/**
 * Runtime theming for the base element: `brand`, `swatches()`,
 * `exportTokens()` and `WarKitElement.createTheme()`. Import this module once,
 * before the first render, in applications that build themes at runtime:
 *
 * ```ts
 * import '@warlockcode/warui/features/runtime-theme';
 * ```
 *
 * Without it those APIs warn (`brand`) or throw, and component bundles do not
 * include the theme generator.
 */
import {
  colorScale,
  createTheme,
  exportTokens,
} from '@warlockcode/warui-themes';
import { installRuntimeTheme } from '../base/runtime-theme-slot.js';

installRuntimeTheme({ createTheme, colorScale, exportTokens });

export { colorScale, createTheme, exportTokens };
