/** Palette names a component accepts; anything else falls back to `default`. */
export function resolvePalette<T extends string>(
  value: string | null | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** Sets `data-palette` on the host, or removes it for the fallback palette. */
export function applyPalette(
  host: Element,
  palette: string | null | undefined,
  fallback = 'default',
): void {
  if (!palette || palette === fallback) host.removeAttribute('data-palette');
  else host.setAttribute('data-palette', palette);
}
