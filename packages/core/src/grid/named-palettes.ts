export type GridPalettes = Readonly<Record<string, string>>;

/** Resolves 'palette:name' references; missing names fall back with a warning. */
export function gridResolvePaletteColor(
  ref: string,
  palettes: GridPalettes,
  fallback = 'var(--war-color-text)',
): { value: string; warning?: string } {
  if (!ref.startsWith('palette:')) return { value: ref };
  const name = ref.slice('palette:'.length);
  const hit = palettes[name];
  return hit
    ? { value: hit }
    : { value: fallback, warning: `Unknown palette colour "${name}"` };
}

export function gridSerializePalettes(palettes: GridPalettes): string {
  return JSON.stringify(palettes);
}

export function gridRestorePalettes(json: string): GridPalettes {
  return JSON.parse(json) as GridPalettes;
}
