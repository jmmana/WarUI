/**
 * The system colour that reads better on a hex accent. Used under a light colour
 * scheme, where `var(--war-color-on-surface)` is dark and the surface token is light.
 */
export function onAccent(
  accent: string,
): 'var(--war-color-on-surface)' | 'var(--war-color-surface)' {
  const hex = accent.replace('#', '');
  const full =
    hex.length === 3 ? Array.from(hex, (c) => c + c).join('') : hex.slice(0, 6);
  const [r = 0, g = 0, b = 0] = [0, 2, 4].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (light + 0.05) / 0.05 >= 1.05 / (light + 0.05)
    ? 'var(--war-color-on-surface)'
    : 'var(--war-color-surface)';
}

/** The custom properties a theme tool can set on the host. */
export const THEME_TOKENS = [
  '--war-dtp-radius',
  '--war-dtp-cell-size',
  '--war-dtp-font-family',
  '--war-dtp-font-size',
  '--war-dtp-title-weight',
  '--war-dtp-focus-color',
  '--war-dtp-focus-width',
  '--war-dtp-focus-offset',
  '--war-dtp-accent',
  '--war-dtp-on-accent',
  '--war-dtp-invalid-color',
  '--war-dtp-elevation',
  '--war-dtp-z',
  '--war-dtp-motion',
  '--war-dtp-easing',
  '--war-dtp-motion-offset',
] as const;

/** Adds extra part names, classes and inline styles to the named parts. */
export function decorate(
  root: ParentNode,
  classes: Record<string, string> | undefined,
  styles: Record<string, string> | undefined,
): void {
  for (const name of new Set([
    ...Object.keys(classes ?? {}),
    ...Object.keys(styles ?? {}),
  ]))
    for (const el of root.querySelectorAll<HTMLElement>(`[part~="${name}"]`)) {
      for (const extra of (classes?.[name] ?? '').split(' ').filter(Boolean)) {
        el.classList.add(extra);
        el.part?.add(extra);
      }
      const style = styles?.[name];
      if (style)
        for (const rule of style.split(';')) {
          const [key, ...value] = rule.split(':');
          if (key?.trim() && value.length)
            el.style.setProperty(key.trim(), value.join(':').trim());
        }
    }
}
