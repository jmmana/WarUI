/** One `--war-cal-*` custom property of the calendar. */
export interface CalendarToken {
  readonly name: string;
  readonly category: 'color' | 'palette' | 'shape' | 'density' | 'typography' | 'motion';
  /** `property@part,part;property@part`. `$` in `property=template` stands for the token value. */
  readonly targets: string;
  readonly light: string;
  readonly dark: string;
  readonly highContrast: string;
}

type Row = readonly [name: string, targets: string, light: string, dark?: string, highContrast?: string];

function createTokens(category: CalendarToken['category'], rows: readonly Row[]): CalendarToken[] {
  return rows.map(([name, targets, light, dark = light, highContrast = dark]) => ({ name, category, targets, light, dark, highContrast }));
}

const CELLS = 'day-cell,header-cell,slot';

const COLORS: readonly Row[] = [
  ['body-bg', 'background@root,body,time-gutter', '#ffffff', '#0d1117', '#000000'],
  ['fg', 'color@root', '#1f2328', '#e6edf3', '#ffffff'],
  ['header-bg', 'background@header,header-cell', '#f6f8fa', '#161b22', '#000000'],
  ['toolbar-bg', 'background@toolbar', '#ffffff', '#0d1117', '#000000'],
  ['footer-bg', 'background@footer', '#ffffff', '#0d1117', '#000000'],
  ['muted-fg', 'color@time-gutter,week-number,event-time-gutter', '#57606a', '#9da7b3', '#ffffff'],
  ['border', `border-color@${CELLS},button,editor`, '#767676', '#6e7681', '#ffffff'],
  ['accent', 'accent-color@root;border-color@button[aria-pressed="true"]', '#0969da', '#58a6ff', '#ffd700'],
  ['accent-fg', 'color@button[aria-pressed="true"]', '#ffffff', '#0d1117', '#000000'],
  ['accent-bg', 'background@button[aria-pressed="true"]', 'var(--war-cal-accent, var(--_war-cal-accent))'],
  ['surface', 'background@popover,editor,button', '#ffffff', '#161b22', '#000000'],
  ['today-ring', 'outline-color@day-cell[data-today]', '#0969da', '#58a6ff', '#00ffff'],
  ['today-bg', 'background@day-cell[data-today]', '#ddf4ff', '#0c2d4f', '#000000'],
  ['weekend-bg', 'background@day-cell[data-weekend]', '#f6f8fa', '#131920', '#000000'],
  ['selected-bg', 'background@day-cell[data-selected],slot[data-selected]', '#cfe6ff', '#1f4b7a', '#333333'],
  ['outside-fg', 'color@day-cell[data-outside-month]', '#636c76', '#848d97', '#e0e0e0'],
  ['past-fg', 'color@day-cell[data-past] [data-part="day-number"]', '#636c76', '#848d97', '#e0e0e0'],
  ['focus-ring', 'outline-color@root :focus-visible', '#0969da', '#58a6ff', '#ffff00'],
  ['popover-border', 'border-color@popover', '#767676', '#8b949e', '#ffffff'],
  ['cancelled-fg', 'color@event[data-status="cancelled"]', '#424a53', '#c9d1d9', '#ffffff'],
  ['cancelled-bg', 'background@event[data-status="cancelled"]', '#eaeef2', '#30363d', '#000000'],
];

const SHAPE: readonly Row[] = [
  ['radius', 'border-radius@root', '0.375rem'],
  ['radius-chip', 'border-radius@event', '0.25rem'],
  ['radius-popover', 'border-radius@popover,editor', '0.375rem'],
  ['radius-button', 'border-radius@button', '0.25rem'],
  ['space-xs', 'gap@header;padding-inline@event', '0.25rem'],
  ['space-sm', 'gap@toolbar;padding-inline-end@time-gutter', '0.5rem'],
  ['space-md', 'padding@popover,editor', '0.75rem'],
  ['border-width', `border-width@${CELLS},button`, '1px', '1px', 'var(--war-cal-hc-border-width, 2px)'],
  ['hc-border-width', 'border-width@root[data-war-theme="high-contrast"] [data-part="event"]', '2px'],
  ['elevation-popover', 'box-shadow@popover,editor', '0 4px 16px rgb(0 0 0 / 0.25)', '0 4px 16px rgb(0 0 0 / 0.6)', 'none'],
  ['focus-ring-width', 'outline-width=max(2px, $)@root :focus-visible', '2px', '2px', '3px'],
  ['event-accent-inline-start', 'border-inline-start-width@event', '1px', '1px', '4px'],
];

const DENSITY: readonly Row[] = [
  ['density-target', 'min-block-size@button,more-link,event;min-inline-size@button', '32px'],
  ['density-cell-padding', 'padding@day-cell,header-cell', '0.25rem'],
  ['density-chip-height', 'min-block-size@event', '32px'],
  ['density-row-height', 'min-block-size@day-cell', '6rem'],
  ['density-font-step', 'zoom@event-none', '1'],
  ['slot-height', 'min-block-size@slot-none', 'auto'],
];

const BASE = 'var(--war-cal-font-size-base, var(--_war-cal-font-size-base))';
const STEP = 'var(--war-cal-density-font-step, var(--_war-cal-density-font-step))';
const size = (ratio: number): string => `max(0.625rem, calc(${BASE} * ${ratio} * ${STEP}))`;

const TYPOGRAPHY: readonly Row[] = [
  ['font-family', 'font-family@root', 'var(--war-font-family, system-ui, sans-serif)'],
  ['font-size-base', 'font-size@root', '0.875rem'],
  ['font-size-title', 'font-size@title', size(1.25)],
  ['font-size-day', 'font-size@day-number', size(1)],
  ['font-size-label', 'font-size@header-cell,time-gutter,week-number', size(0.857)],
  ['font-size-event', 'font-size@event,more-link', size(0.857)],
  ['font-weight-header', 'font-weight@header-cell,title', '600'],
  ['font-weight-day', 'font-weight@day-number', '400'],
  ['font-weight-today', 'font-weight@day-cell[data-today] [data-part="day-number"]', '700'],
  ['font-weight-event', 'font-weight@event-title', '500'],
  ['line-height', 'line-height@root', '1.4'],
  ['line-height-event', 'line-height@event', '1.25'],
  ['event-line-clamp', '-webkit-line-clamp@event-title', '1'],
  ['numeric', 'font-variant-numeric@day-number,time-gutter,event-time,week-number', 'tabular-nums'],
];

const MOTION: readonly Row[] = [
  ['duration-short', 'transition-duration@event,button', '100ms'],
  ['duration-medium', 'transition-duration@popover', '250ms'],
  ['easing-standard', 'transition-timing-function@event,button,popover', 'cubic-bezier(0.2, 0, 0, 1)'],
];

type Trio = readonly [bg: string, fg: string, border: string];

/** Slot 0 is the neutral one. */
const PALETTE_LIGHT: readonly Trio[] = [
  ['#eaeef2', '#1f2328', '#57606a'], ['#ddf4ff', '#0a3069', '#0969da'], ['#dafbe1', '#044f1e', '#1a7f37'],
  ['#fff8c5', '#4d2d00', '#9a6700'], ['#ffebe9', '#82071e', '#cf222e'], ['#fbefff', '#512a97', '#8250df'],
  ['#ffeff7', '#772048', '#bf3989'], ['#fff1e5', '#762c00', '#bc4c00'], ['#d5f5f2', '#0b3d3a', '#1b7c74'],
  ['#e7e9ff', '#22267a', '#4f56d3'], ['#eef7d0', '#2f3d00', '#5c7a00'],
];
const PALETTE_DARK: readonly Trio[] = [
  ['#30363d', '#f0f3f6', '#9da7b3'], ['#0c2d6b', '#cae8ff', '#58a6ff'], ['#033a16', '#aff5b4', '#3fb950'],
  ['#4b2900', '#f8e3a1', '#d29922'], ['#67060c', '#ffdcd7', '#ff7b72'], ['#3c1e70', '#eddeff', '#bc8cff'],
  ['#5e103e', '#ffdaec', '#f778ba'], ['#5a1e02', '#ffdfb6', '#f0883e'], ['#06373a', '#b3f0ea', '#39c5bb'],
  ['#1f2266', '#dfe1ff', '#8b92f8'], ['#283300', '#e2f5a0', '#9cc20a'],
];
const PALETTE_HC = ['#ffffff', '#7ec8ff', '#7dff9a', '#ffe066', '#ff9d96', '#d9b8ff', '#ffa6d5', '#ffb86b', '#6ff7ea', '#b9bdff', '#d4ff4f'];

function createPalette(): CalendarToken[] {
  return PALETTE_LIGHT.flatMap((light, slot) =>
    createTokens('palette', (['bg', 'fg', 'border'] as const).map((part, i): Row => [
      `palette-${slot}-${part}`, '', light[i]!, PALETTE_DARK[slot]![i]!, part === 'bg' ? '#000000' : PALETTE_HC[slot]!,
    ])),
  );
}

/** The two inks a computed text colour chooses between, over a background given at run time. */
export const CALENDAR_INKS = { onDark: '#ffffff', onLight: '#000000' } as const;

/** Every documented calendar token: the reference table, the stylesheets and the theme builder read it. */
export const CALENDAR_TOKENS: readonly CalendarToken[] = [
  ...createTokens('color', COLORS),
  ...createPalette(),
  ...createTokens('shape', SHAPE),
  ...createTokens('density', DENSITY),
  ...createTokens('typography', TYPOGRAPHY),
  ...createTokens('motion', MOTION),
];

/** Token values of each density preset. */
export const CALENDAR_DENSITIES: Readonly<Record<'compact' | 'standard' | 'comfortable', Readonly<Record<string, string>>>> = {
  compact: { 'density-target': '24px', 'density-cell-padding': '0.125rem', 'density-chip-height': '24px', 'density-row-height': '4.5rem', 'density-font-step': '0.93' },
  standard: { 'density-target': '32px', 'density-cell-padding': '0.25rem', 'density-chip-height': '32px', 'density-row-height': '6rem', 'density-font-step': '1' },
  comfortable: { 'density-target': '44px', 'density-cell-padding': '0.5rem', 'density-chip-height': '44px', 'density-row-height': '8rem', 'density-font-step': '1.1' },
};
