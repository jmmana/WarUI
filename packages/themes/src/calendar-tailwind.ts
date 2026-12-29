import { CALENDAR_TOKENS } from './calendar-tokens.js';

const STATES = ['today', 'selected', 'weekend', 'outside-month', 'disabled', 'dragging', 'past', 'all-day'] as const;

/** The part of the Tailwind plugin API the plugin uses; the package never imports Tailwind. */
export interface CalendarTailwindApi {
  readonly addVariant: (name: string, definition: string) => void;
}

/** `war-today:`, `war-selected:` and the other state variants. */
export function createCalendarVariants({ addVariant }: CalendarTailwindApi): void {
  for (const state of STATES) addVariant(`war-${state}`, `&[data-${state}]`);
  addVariant('war-forced', '@media (forced-colors: active)');
}

function createScale(prefix: string): Record<string, string> {
  const names = CALENDAR_TOKENS.map((token) => token.name).filter((name) => name.startsWith(prefix));
  return Object.fromEntries(names.map((name) => [`war-cal-${name.slice(prefix.length)}`, `var(--war-cal-${name}, var(--_war-cal-${name}))`]));
}

/**
 * Tailwind preset. `bridge` maps theme values back onto the calendar tokens, for example
 * `{ accent: theme('colors.brand.500') }`. With the class dark mode strategy set
 * `theme: 'auto'` and give the calendar tokens a `.dark` rule, or set `theme: 'dark'`.
 */
export function createCalendarTailwindPreset(bridge: Readonly<Record<string, string>> = {}) {
  const colors = CALENDAR_TOKENS.filter((token) => token.category === 'color' || token.category === 'palette');
  const variables = Object.fromEntries(Object.entries(bridge).map(([name, value]) => [`--war-cal-${name}`, value]));
  return {
    theme: {
      extend: {
        colors: Object.fromEntries(colors.map((token) => [`war-cal-${token.name}`, `var(--war-cal-${token.name}, var(--_war-cal-${token.name}))`])),
        borderRadius: createScale('radius-'),
        spacing: createScale('space-'),
      },
    },
    plugins: [
      (api: CalendarTailwindApi & { addBase?(base: Record<string, Record<string, string>>): void }): void => {
        createCalendarVariants(api);
        if (Object.keys(variables).length > 0) api.addBase?.({ '.war-calendar': variables });
      },
    ],
  };
}
