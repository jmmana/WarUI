/**
 * Ready made panel looks, each one only a set of tokens: assign it to `tokens`
 * on the element (all panels) or on one item. No markup changes between them.
 */
export const dashboardChromePresets: Readonly<
  Record<'flat' | 'outlined' | 'elevated' | 'ghost', Record<string, string>>
> = {
  flat: {
    '--war-dash-tile-border': 'transparent',
    '--war-dash-tile-shadow': 'none',
    '--war-dash-tile-bg':
      'color-mix(in srgb, var(--_text) 5%, var(--_surface))',
    '--war-dash-tile-border-hover': 'var(--_border)',
  },
  outlined: {
    '--war-dash-tile-border': 'var(--_border)',
    '--war-dash-tile-shadow': 'none',
    '--war-dash-tile-bg': 'var(--_surface)',
    '--war-dash-tile-border-hover': 'var(--_accent)',
  },
  elevated: {
    '--war-dash-tile-border': 'transparent',
    '--war-dash-tile-shadow':
      '0 2px 8px color-mix(in srgb, var(--_text) 25%, transparent)',
    '--war-dash-tile-bg': 'var(--_surface)',
    '--war-dash-tile-border-hover': 'var(--_border)',
  },
  ghost: {
    '--war-dash-tile-border': 'transparent',
    '--war-dash-tile-shadow': 'none',
    '--war-dash-tile-bg': 'transparent',
    '--war-dash-tile-border-hover': 'var(--_accent)',
  },
};
