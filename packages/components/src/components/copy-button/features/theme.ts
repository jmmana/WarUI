/**
 * Per-instance theming from `brand`, `palette`, `customPalette`, `fontScale` and `tokens`,
 * written as an adopted sheet. Loaded when one of those properties is set.
 */
import type { CopyButtonHost } from '../copy-button-host.js';
import {
  createCopyButtonTheme,
  parseBrandInput,
  paletteThemeTokens,
  fontScale as buildFontScaleTokens,
  tokensToCss,
  applyNonceSheet,
} from '../copy-theming.js';

/** The custom properties the theming properties of the button ask for. */
function getInstanceTokens(host: CopyButtonHost): Record<string, string> {
  const collected: Record<string, string> = {};
  const brandInput = parseBrandInput(host.brand);
  if (brandInput) {
    try {
      Object.assign(collected, createCopyButtonTheme(brandInput).tokens);
    } catch {
      // invalid brand input ignored safely
    }
  }
  const activePalette = host.customPalette ?? host.palette;
  if (activePalette) {
    try {
      Object.assign(collected, paletteThemeTokens(activePalette));
    } catch {
      // unknown palette ignored safely
    }
  }
  if (
    host.fontScale !== undefined &&
    Number.isFinite(host.fontScale) &&
    host.fontScale > 0
  ) {
    Object.assign(collected, buildFontScaleTokens(host.fontScale));
  }
  return { ...collected, ...host.tokens };
}

/** Replaces the theme sheet of one button. */
export function applyInstanceSheet(host: CopyButtonHost): void {
  host.clearInstanceSheet = applyNonceSheet(
    host.shadowRoot ?? host.ownerDocument,
    'war-copy-button-instance',
    tokensToCss(':host', getInstanceTokens(host)),
    host.nonce || undefined,
  );
}
