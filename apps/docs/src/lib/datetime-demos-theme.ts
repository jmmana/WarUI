import type { Feature } from './datetime-feature.js';

const style =
  (name: string, value: string) =>
  ({ el }: { el: HTMLElement }) => {
    el.style.setProperty(name, value);
  };

const choose = (
  title: string,
  behaviour: string,
  property: string,
  values: string[],
): Feature => ({
  title,
  behaviour,
  setup: ({ el, button }) => {
    for (const value of values)
      button(value, () => {
        Object.assign(el, { [property]: value });
      });
  },
});

export const themeDemos: Record<string, Feature> = {
  'DATE-A18-F01': {
    title: 'Contrast-safe default theme',
    behaviour: 'System text on system background, readable in any mode.',
    props: { colorScheme: 'light' },
  },
  'DATE-A18-F03': {
    title: 'System color scheme',
    behaviour: 'The picker follows the operating system setting.',
    props: { colorScheme: 'auto' },
  },
  'DATE-A18-F04': {
    title: 'Design tokens as CSS custom properties',
    behaviour: 'Tokens change the cell size and corner radius.',
    setup: ({ el }) => {
      el.style.setProperty('--war-dtp-cell-size', '2.75rem');
      el.style.setProperty('--war-dtp-radius', '50%');
    },
  },
  'DATE-A18-F05': choose(
    'Visual variants: outlined, filled, borderless',
    'Change the look of the field.',
    'appearance',
    ['outlined', 'filled', 'borderless'],
  ),
  'DATE-A18-F06': choose('Size variants', 'Scale the whole control.', 'size', [
    'sm',
    'md',
    'lg',
  ]),
  'DATE-A18-F07': choose(
    'Density variants for the grid',
    'Tighten or loosen the day cells.',
    'density',
    ['compact', 'comfortable'],
  ),
  'DATE-A18-F08': {
    title: 'Brand accent with contrast guard',
    behaviour: 'The selected text turns black or white to stay readable.',
    props: { accent: '#ffd400' },
    setup: ({ el, button }) => {
      button('Navy', () => {
        el.accent = '#102a6b';
      });
    },
  },
  'DATE-A18-F09': {
    title: 'Scoped per-instance theming',
    behaviour: 'Only this picker gets the large radius.',
    setup: style('--war-dtp-radius', '1rem'),
  },
  'DATE-A18-F10': {
    title: 'Part-based styling hooks',
    behaviour: 'Page CSS styles ::part(title) and ::part(day).',
    setup: ({ el, doc }) => {
      el.classList.add('parts-demo');
      const sheet = doc.createElement('style');
      sheet.textContent =
        '.parts-demo::part(title) { text-transform: uppercase; }';
      el.before(sheet);
    },
  },
  'DATE-A18-F11': {
    title: 'Per-slot class overrides',
    behaviour: 'The title gains an extra class and part name.',
    props: { classNames: { title: 'brand-title' } },
  },
  'DATE-A18-F12': {
    title: 'Per-slot inline style overrides',
    behaviour: 'The title is italic and spaced.',
    props: {
      slotStyles: { title: 'font-style: italic; letter-spacing: 0.1em' },
    },
  },
  'DATE-A18-F13': {
    title: 'State styling hooks',
    behaviour: 'data-empty appears on the host after Clear.',
    props: { showClearButton: true },
  },
  'DATE-A18-F14': {
    title: 'Per-day class and style callback',
    behaviour: 'Pay days are underlined.',
    props: {
      dayStyle: (date: Date) =>
        date.getUTCDate() === 25
          ? { part: 'payday', style: 'text-decoration: underline' }
          : undefined,
    },
  },
  'DATE-A18-F15': {
    title: 'Shape and radius tokens',
    behaviour: 'Square corners from one token.',
    setup: style('--war-dtp-radius', '0px'),
  },
  'DATE-A18-F16': {
    title: 'Typography tokens',
    behaviour: 'The calendar uses a serif face.',
    setup: style('--war-dtp-font-family', 'Georgia, serif'),
  },
  'DATE-A18-F17': {
    title: 'Focus indicator customisation',
    behaviour: 'Tab into the grid to see a thick dashed-offset ring.',
    setup: ({ el }) => {
      el.style.setProperty('--war-dtp-focus-width', '4px');
      el.style.setProperty('--war-dtp-focus-offset', '2px');
    },
  },
  'DATE-A18-F18': {
    title: 'Customisable animations',
    behaviour: 'Open the picker: the panel enters slowly from below.',
    props: { display: 'popup' },
    setup: ({ el }) => {
      el.style.setProperty('--war-dtp-motion', '600ms');
      el.style.setProperty('--war-dtp-motion-offset', '24px');
    },
  },
  'DATE-A18-F19': {
    title: 'Disable animations and respect reduced motion',
    behaviour: 'no-animation opens the panel instantly.',
    props: { display: 'popup', noAnimation: true },
  },
  'DATE-A18-F20': {
    title: 'Unstyled (headless) mode',
    behaviour: 'Component styles are removed; behaviour stays.',
    props: { unstyled: true },
    setup: ({ el, button }) => {
      button('Toggle styles', () => {
        el.unstyled = !el.unstyled;
      });
    },
  },
  'DATE-A18-F21': {
    title: 'Theme builder compatibility',
    behaviour: 'Read every theme token and its value.',
    setup: ({ el, button, log }) => {
      el.style.setProperty('--war-dtp-radius', '8px');
      button('List tokens', () => {
        const tokens = el.getThemeTokens();
        log(
          `${Object.keys(tokens).length} tokens, radius ${tokens['--war-dtp-radius']}`,
        );
      });
    },
  },
  'DATE-A18-F22': {
    title: 'Forced-colors and high-contrast support',
    behaviour:
      'In forced colours the selection uses Highlight; try emulation in dev tools.',
    props: { colorScheme: 'auto' },
  },
  'DATE-A18-F23': {
    title: 'RTL-aware styling',
    behaviour: 'Logical properties mirror the range ends.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      viewDate: 1710460800000,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    },
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A18-F24': {
    title: 'Validation state theming',
    behaviour: 'The invalid colour comes from a token.',
    props: { invalid: true, errorMessage: 'Pick another day.' },
    setup: style('--war-dtp-invalid-color', 'darkorange'),
  },
  'DATE-A18-F25': {
    title: 'Popover elevation and layering tokens',
    behaviour: 'Open the picker: a deeper shadow and its own z-index.',
    props: { display: 'popup' },
    setup: ({ el }) => {
      el.style.setProperty('--war-dtp-elevation', '0 12px 32px GrayText');
      el.style.setProperty('--war-dtp-z', '5000');
    },
  },
};
