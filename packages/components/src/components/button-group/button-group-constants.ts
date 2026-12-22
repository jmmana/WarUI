import { Messages } from '@warlockcode/warui-core/i18n/catalog';

export const ORIENTATIONS = ['horizontal', 'vertical'] as const;

export const SIZES = ['sm', 'md', 'lg'] as const;

export const VARIANTS = [
  'primary',
  'secondary',
  'tertiary',
  'danger',
  'ghost',
  'link',
] as const;

export const GAPS = ['none', 'xs', 'sm', 'md', 'lg'] as const;

export const RESPONSIVE = ['none', 'wrap', 'stack'] as const;

export const OVERFLOWS = ['none', 'menu'] as const;

export const SEPARATORS = ['none', 'all', 'sections'] as const;

export const STICKY = ['none', 'top', 'bottom'] as const;

export const BADGE_POSITIONS = ['end', 'top-end', 'top-start'] as const;

export const PALETTES = [
  'blues',
  'orange-blue',
  'okabe-ito',
  'brand',
  'sequential',
  'diverging',
  'categorical',
  'accessible',
] as const;

export const BADGE_STYLE =
  'box-sizing:border-box;min-inline-size:1.25em;padding-inline:0.35em;border-radius:999px;font-size:0.75em;line-height:1.25em;font-weight:600;text-align:center;background:var(--war-button-group-badge-background,var(--war-color-danger));color:var(--war-button-group-badge-foreground,var(--war-color-on-danger));';

export const BADGE_PLACE: Record<string, string> = {
  end: 'margin-inline-start:var(--war-space-xs);',
  'top-end':
    'position:absolute;inset-block-start:0;inset-inline-end:0;transform:translate(35%,-35%);',
  'top-start':
    'position:absolute;inset-block-start:0;inset-inline-start:0;transform:translate(-35%,-35%);',
};

export const SR_ONLY =
  'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;';

export const GENERATED =
  '[data-war-group-badge], [data-war-group-newtab], [data-war-group-check], [data-war-group-palette-cue], [data-war-group-formatted], [data-war-group-display]';

export const LIGHT_CSP_CSS = `[data-war-group-badge]{${BADGE_STYLE}}[data-war-group-badge][data-war-group-badge-place='end']{${BADGE_PLACE.end}}[data-war-group-badge][data-war-group-badge-place='top-end']{${BADGE_PLACE['top-end']}}[data-war-group-badge][data-war-group-badge-place='top-start']{${BADGE_PLACE['top-start']}}[data-war-group-newtab]{${SR_ONLY}}`;

export const MENU_ITEM =
  '[role^="menuitem"], button, a[href], war-button, [tabindex]:not([tabindex="-1"])';

export const buttonGroupMessages = new Messages();

export const bool = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : 'false'),
};
