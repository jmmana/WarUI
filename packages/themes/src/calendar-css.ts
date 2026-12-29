import { CALENDAR_DENSITIES, CALENDAR_TOKENS, type CalendarToken } from './calendar-tokens.js';

/** The cascade layers of the calendar, lowest first. The names are public. */
export const CALENDAR_LAYER_ORDER = '@layer war.reset, war.structure, war.theme, war.components;';

export type CalendarStylesheet = 'all' | 'light' | 'dark' | 'structure';

const ROOT = '.war-calendar';
const where = (selector: string): string => `:where(${selector})`;

function createDeclarations(values: Readonly<Record<string, string>>): string {
  return Object.entries(values).map(([name, value]) => `--_war-cal-${name}:${value};`).join('');
}

function createThemeValues(key: 'light' | 'dark' | 'highContrast'): string {
  return createDeclarations(Object.fromEntries(CALENDAR_TOKENS.map((token) => [token.name, token[key]])));
}

function createSelector(target: string): string {
  if (target.startsWith('root ')) return where(`${ROOT} ${target.slice(5)}`);
  if (target.startsWith('root[')) return where(`${ROOT}${target.slice(4)}`);
  const part = /^[a-z-]+/.exec(target)![0];
  const rest = target.slice(part.length);
  return part === 'root' ? where(`${ROOT}${rest}`) : where(`${ROOT} [data-part="${part}"]${rest}`);
}

function createRules(token: CalendarToken): string {
  const value = `var(--war-cal-${token.name},var(--_war-cal-${token.name}))`;
  return token.targets
    .split(';')
    .filter(Boolean)
    .map((entry) => {
      const [left, parts] = entry.split('@') as [string, string];
      const [property, template] = left.split('=') as [string, string?];
      const selector = parts.split(',').map(createSelector).join(',');
      return `${selector}{${property}:${template ? template.replace('$', value) : value}}`;
    })
    .join('\n');
}

function createStructure(): string {
  return [
    `@layer war.reset{${where(`${ROOT} *`)}{box-sizing:border-box}}`,
    '@layer war.structure{',
    `${where(ROOT)}{display:flex;flex-direction:column;position:relative}`,
    `${where(`${ROOT} [data-part="grid"]`)}{border-collapse:collapse;table-layout:fixed;inline-size:100%}`,
    `${where(`${ROOT} [data-part="event-title"]`)}{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;white-space:normal}`,
    `${where(`${ROOT} [data-part="event"]`)}{overflow:var(--war-cal-slot-overflow,hidden)}`,
    '}',
  ].join('\n');
}

function createLight(): string {
  return `@layer war.theme{${where(ROOT)}{color-scheme:light;${createThemeValues('light')}}}`;
}

function createDark(): string {
  const values = `color-scheme:dark;${createThemeValues('dark')}`;
  const auto = where(`${ROOT}[data-theme="auto"]:not([data-war-theme]),${ROOT}[data-war-theme="auto"]`);
  return [
    `@layer war.theme{${where(`${ROOT}[data-war-theme="dark"],${ROOT}[data-theme="dark"]:not([data-war-theme])`)}{${values}}`,
    `@media (prefers-color-scheme: dark){${auto}{${values}}}}`,
  ].join('\n');
}

function createHighContrast(): string {
  return `@layer war.theme{${where(`${ROOT}[data-war-theme="high-contrast"]`)}{color-scheme:dark;${createThemeValues('highContrast')}}}`;
}

function createDensities(): string {
  const rules = Object.entries(CALENDAR_DENSITIES)
    .map(([name, values]) => `${where(`${ROOT}[data-war-density="${name}"]`)}{${createDeclarations(values)}}`)
    .join('\n');
  return `@layer war.theme{${rules}}`;
}

function createStates(): string {
  const part = (name: string, rest = ''): string => where(`${ROOT} [data-part="${name}"]${rest}`);
  return [
    `${part('day-cell', '[data-today]')}{outline-style:solid;outline-width:var(--war-cal-focus-ring-width,2px);outline-offset:-2px}`,
    `${where(`${ROOT} :focus-visible`)}{outline-style:solid}`,
    `${part('button')},${part('event')},${part('popover')}{border-style:solid}`,
    `${part('popover')},${part('editor')}{border-width:max(1px,var(--war-cal-border-width,1px))}`,
    `${part('event', '[data-status="tentative"]')}{border-style:dashed}`,
    `${part('event', '[data-status="cancelled"]')}{text-decoration:line-through}`,
    `${where(`${ROOT}[data-war-reduced]`)},${where(`${ROOT}[data-war-reduced] *`)}{transition-duration:0s;animation-duration:0s;scroll-behavior:auto}`,
    `@media (prefers-reduced-motion: reduce){${where(`${ROOT}:not([data-war-motion="never"]) *`)}{transition-duration:0s;animation-duration:0s;scroll-behavior:auto}}`,
  ].join('\n');
}

/** The documented exception to "no !important": forced colors must beat every author rule. */
function createForcedColors(): string {
  const part = (name: string, rest = ''): string => where(`${ROOT} [data-part="${name}"]${rest}`);
  const styles = ['solid', 'dashed', 'dotted', 'double'];
  const categories = styles.map((style, i) => {
    const slots = [0, 1, 2].map((n) => `[data-war-slot="${n * 4 + i}"]`).join(',');
    return `${part('event', `:is(${slots})`)}{border-style:${style}!important;border-width:3px!important}`;
  });
  return [
    '@media (forced-colors: active){',
    `${part('event')}{border:1px solid CanvasText!important;background-image:none!important}`,
    `${part('day-cell', '[data-today]')}{outline:3px double CanvasText!important;outline-offset:-3px}`,
    `${part('day-cell', '[data-selected]')},${part('slot', '[data-selected]')}{forced-color-adjust:none;background:Highlight!important;color:HighlightText!important}`,
    `${part('button', '[aria-pressed="true"]')}{forced-color-adjust:none;background:Highlight!important;color:HighlightText!important}`,
    `${where(`${ROOT} :focus-visible`)}{outline:3px solid Highlight!important}`,
    ...categories,
    `${part('event', '[data-category]')}::after{content:" [" attr(data-category) "]"}`,
    '}',
  ].join('\n');
}

function createComponents(): string {
  return `@layer war.components{\n${CALENDAR_TOKENS.map(createRules).filter(Boolean).join('\n')}\n${createStates()}\n${createForcedColors()}\n}`;
}

/** CSS of `war-calendar.css` (`all`), `war-calendar-light.css`, `-dark.css` or `-structure.css`. */
export function getCalendarStylesheet(name: CalendarStylesheet = 'all'): string {
  const parts = {
    structure: [createStructure],
    light: [createStructure, createLight, createDensities, createComponents],
    dark: [createStructure, createLight, createDark, createDensities, createComponents],
    all: [createStructure, createLight, createDark, createHighContrast, createDensities, createComponents],
  }[name];
  return [CALENDAR_LAYER_ORDER, ...parts.map((create) => create())].join('\n') + '\n';
}

/** The CSS of a registered theme: its token values over the light theme. */
export function getCalendarThemeCss(name: string, tokens: Readonly<Record<string, string>>): string {
  return `@layer war.theme{${where(`${ROOT}[data-war-theme="${name}"]`)}{${createDeclarations(tokens)}}}`;
}
