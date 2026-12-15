// The base element builds themes at runtime only when the host imports
// `@warlockcode/warui/features/runtime-theme`, which fills this slot. Elements
// that never use `brand`, `swatches()`, `exportTokens()` or `createTheme()`
// therefore do not ship the theme generator.
import type {
  colorScale,
  createTheme,
  exportTokens,
} from '@warlockcode/warui-themes';

/** The theme generator functions the base element can use. */
export interface RuntimeTheme {
  createTheme: typeof createTheme;
  colorScale: typeof colorScale;
  exportTokens: typeof exportTokens;
}

let installed: RuntimeTheme | undefined;

/** Called by `features/runtime-theme`; later calls replace the generator. */
export function installRuntimeTheme(theme: RuntimeTheme): void {
  installed = theme;
}

/** The installed generator, or undefined when the feature was not imported. */
export function runtimeTheme(): RuntimeTheme | undefined {
  return installed;
}

/** The installed generator; throws a clear error when it was not imported. */
export function requireRuntimeTheme(api: string): RuntimeTheme {
  if (!installed)
    throw new Error(
      `WarUI: ${api} builds themes at runtime. Import '@warlockcode/warui/features/runtime-theme' once in the host application.`,
    );
  return installed;
}
