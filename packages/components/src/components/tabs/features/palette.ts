import { paletteTokens, type PaletteName } from '@warlockcode/warui-themes';

/** Returns the colours of the named palette for the tab groups. */
export function getGroupColors(palette: PaletteName): string[] {
  return Object.values(paletteTokens(palette, 8));
}
