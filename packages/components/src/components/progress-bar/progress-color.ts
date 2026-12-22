/** Theme colours of parts and segments; only the lists and overlays features draw them. */
const palette = ['primary', 'success', 'warning', 'danger'] as const;

/**
 * Resolves a colour name to a theme token; unknown input uses the palette.
 */
export function getProgressColor(color: string | undefined, index = 0): string {
  if (color?.startsWith('var(')) return color;
  const name = /^[a-z-]+$/.test(color ?? '')
    ? color
    : palette[index % palette.length];
  return `var(--war-color-${name})`;
}
