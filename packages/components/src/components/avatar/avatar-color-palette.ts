/* ------------------------------------------------------------------ */
/* Colour from name (AVAT-A01-F08)                                     */
/* ------------------------------------------------------------------ */

/**
 * Default palette. Entries are token names: `primary` maps to the pair
 * `--war-color-primary` / `--war-color-on-primary`, which the theme keeps readable.
 */
export const DEFAULT_AVATAR_PALETTE: readonly string[] = Object.freeze([
  'primary',
  'secondary',
  'success',
  'warning',
  'danger',
  'info',
]);


export interface AvatarColor {
  background: string;
  foreground: string;
}


const TOKEN_NAME = /^[a-z][a-z0-9-]*$/;


/** FNV-1a hash over UTF-16 code units. */
export function computeNameHash(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}


/**
 * Stable token pair for a name, or `undefined` for an empty name. The same
 * name always yields the same colour; case and surrounding space are ignored.
 * Invalid palette entries are dropped; an empty palette uses the default one.
 */
export function getColorFromName(
  name: unknown,
  palette: unknown = DEFAULT_AVATAR_PALETTE,
): AvatarColor | undefined {
  if (typeof name !== 'string') return undefined;
  const key = name.trim().replace(/\s+/gu, ' ').normalize('NFC').toLowerCase();
  if (!key) return undefined;
  const valid = Array.isArray(palette)
    ? palette.filter(
        (entry): entry is string =>
          typeof entry === 'string' && TOKEN_NAME.test(entry),
      )
    : [];
  const entries = valid.length ? valid : DEFAULT_AVATAR_PALETTE;
  const token = entries[computeNameHash(key) % entries.length] as string;
  return {
    background: `var(--war-color-${token})`,
    foreground: `var(--war-color-on-${token})`,
  };
}
