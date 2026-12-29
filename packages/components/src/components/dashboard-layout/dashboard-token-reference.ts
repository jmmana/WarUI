/**
 * Every `--war-dash-*` token: name, type, default, group and description. Names
 * follow `--war-dash-<part or concern>-<property>[-<state>]`. The default is the
 * one declared or used when the page sets nothing; empty means unset. Loaded
 * only by the pages that import it.
 */

export type DashboardTokenGroup =
  'gaps' | 'radii' | 'chrome' | 'handles' | 'placeholders' | 'focus' | 'motion';

export interface DashboardToken {
  readonly name: string;
  readonly type: 'length' | 'color' | 'number' | 'time' | 'other';
  readonly default: string;
  readonly group: DashboardTokenGroup;
  readonly description: string;
}

type Row = [string, DashboardToken['type'], string, string];

const RADIUS = 'var(--war-dash-radius-tile)';
const ACCENT = 'var(--_accent)';
const getTint = (color: string, share: number): string =>
  `color-mix(in srgb, var(${color}) ${share}%, transparent)`;

const ROWS: Record<DashboardTokenGroup, readonly Row[]> = {
  gaps: [
    ['gap-column', 'length', '8px', 'Space between columns; `gap` wins.'],
    ['gap-row', 'length', '8px', 'Space between rows; `gap` wins.'],
    [
      'padding-outer',
      'length',
      '',
      'Space around the grid; `padding` wins. Negative is 0.',
    ],
    [
      'tile-padding',
      'length',
      'calc(var(--war-dash-density-scale, 1) * 1rem - 0.5rem)',
      'Padding of a panel body.',
    ],
    ['header-gap', 'length', '0.25rem', 'Space between the items of a header.'],
    [
      'header-padding-inline-start',
      'length',
      '0.5rem',
      'Header padding before the title.',
    ],
    [
      'header-padding-inline-end',
      'length',
      '0.25rem',
      'Header padding after the actions.',
    ],
    ['density-scale', 'number', '1', '0.75 compact, 1 normal, 1.25 spacious.'],
  ],
  radii: [
    ['radius-tile', 'length', 'var(--_radius)', 'Panel corners.'],
    ['radius-header', 'length', `calc(${RADIUS} - 1px)`, 'Header corners.'],
    ['radius-handle', 'length', '', 'Resize handle corners.'],
    ['radius-placeholder', 'length', RADIUS, 'Drop preview corners.'],
    [
      'radius-focus',
      'length',
      RADIUS,
      'Panel corners while focused; the ring adds its offset.',
    ],
  ],
  chrome: [
    ['tile-bg', 'color', 'var(--_surface)', 'Panel background.'],
    ['tile-color', 'color', '', 'Panel text; inherited when unset.'],
    ['tile-border', 'color', 'var(--_border)', 'Panel border.'],
    [
      'tile-border-hover',
      'color',
      'var(--war-dash-tile-border)',
      'Border while hovered or focused.',
    ],
    ['tile-shadow', 'other', 'none', 'Panel shadow.'],
    ['tile-accent', 'color', '', 'Accent line of a panel.'],
    ['border-width', 'length', '1px', 'Width of the thin lines.'],
    ['border-width-strong', 'length', '2px', 'Panel border in high contrast.'],
    ['header-bg', 'color', 'transparent', 'Header background.'],
    [
      'header-height',
      'length',
      'calc(2rem * var(--war-dash-density-scale, 1))',
      'Least height of a header.',
    ],
    [
      'divider',
      'color',
      'var(--war-dash-tile-border)',
      'Line under the header.',
    ],
    ['title-color', 'color', 'var(--_text)', 'Header text.'],
    ['title-font', 'other', '', 'Font of the header.'],
    ['title-weight', 'number', '600', 'Weight of the title.'],
    ['meta-size', 'length', '0.75em', 'Size of the subtitle and lock badge.'],
    ['meta-opacity', 'number', '0.7', 'Opacity of the subtitle.'],
    [
      'locked-border',
      'color',
      'var(--war-dash-tile-border)',
      'Border of the lock badge.',
    ],
    ['guide-bg', 'color', getTint('--_accent', 8), 'Column guides.'],
  ],
  handles: [
    ['handle-size', 'length', '0.75rem', 'Drawn corner of the resize handle.'],
    [
      'handle-hit-size',
      'length',
      '1.5rem',
      'Target of grip and handle; 2.75rem on touch.',
    ],
    ['handle-stroke', 'length', '2px', 'Line of the drawn corner.'],
    ['handle-color', 'color', 'var(--_border)', 'Grip and handle.'],
    [
      'handle-color-hover',
      'color',
      ACCENT,
      'Grip and handle under the pointer.',
    ],
    ['handle-visibility', 'other', '', '`hidden` hides grip and handle.'],
  ],
  placeholders: [
    ['placeholder-bg', 'color', getTint('--_accent', 20), 'Drop preview fill.'],
    ['placeholder-outline', 'color', ACCENT, 'Drop preview outline.'],
    ['placeholder-opacity', 'number', '', 'Drop preview opacity.'],
    [
      'placeholder-animation',
      'other',
      '',
      'For example `war-dash-pulse 1s infinite`.',
    ],
    [
      'placeholder-invalid-bg',
      'color',
      getTint('--_text', 15),
      'Fill and stripes where a drop is refused.',
    ],
    [
      'placeholder-invalid-outline',
      'color',
      'var(--_text)',
      'Dotted outline where a drop is refused.',
    ],
    ['drag-opacity', 'number', '0.9', 'The panel while it is dragged.'],
  ],
  focus: [
    ['focus-color', 'color', ACCENT, 'Focus ring.'],
    ['focus-width', 'length', '2px', 'Focus ring width.'],
    ['focus-offset', 'length', '2px', 'Space between panel and ring.'],
    ['focus-style', 'other', 'solid', 'Focus ring style.'],
  ],
  motion: [
    ['duration-reflow', 'time', '200ms', 'Panels moving to their place.'],
    ['duration-settle', 'time', '120ms', 'A dropped panel settling.'],
    ['easing', 'other', 'cubic-bezier(0.2, 0, 0, 1)', 'Curve of both.'],
  ],
};

export const dashboardTokenReference: readonly DashboardToken[] = (
  Object.keys(ROWS) as DashboardTokenGroup[]
).flatMap((group) =>
  ROWS[group].map(([name, type, value, description]) => ({
    name: `--war-dash-${name}`,
    type,
    default: value,
    group,
    description,
  })),
);
