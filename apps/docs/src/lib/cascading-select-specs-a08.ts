import type { CascadingSpec } from './cascading-select-specs.js';

const open = [['open', true]] as const;
const tok = (e: unknown, n: string, v: string) =>
  (e as { setToken(n: string, v: string): void }).setToken(n, v);

export const cascadingSpecsA08: Record<string, CascadingSpec> = {
  'CASC-A08-F01': [
    'Design token set',
    'Every colour, size and radius is a --war-cascading-* token.',
    {
      attributes: [...open],
      actions: {
        'Radius 0': (e) => tok(e, '--war-cascading-radius', '0'),
        'Radius 12px': (e) => tok(e, '--war-cascading-radius', '12px'),
      },
    },
  ],
  'CASC-A08-F02': [
    'Light and dark themes',
    'Light, dark or automatic; themechange reports the switch.',
    {
      attributes: [...open],
      events: ['war-themechange'],
      actions: {
        Light: (e) => {
          e['theme'] = 'light';
        },
        Dark: (e) => {
          e['theme'] = 'dark';
        },
        Auto: (e) => {
          e['theme'] = 'auto';
        },
      },
    },
  ],
  'CASC-A08-F03': [
    'High contrast theme',
    'A high-contrast theme keeps the active option outlined.',
    { attributes: [...open, ['theme', 'high-contrast']] },
  ],
  'CASC-A08-F04': [
    'Density presets',
    'Compact, default and comfortable row heights.',
    {
      attributes: [...open],
      actions: {
        Compact: (e) => {
          e['density'] = 'compact';
        },
        Comfortable: (e) => {
          e['density'] = 'comfortable';
        },
      },
    },
  ],
  'CASC-A08-F05': [
    'CSS parts for deep styling',
    'Field, popup, column, option and arrow are parts.',
    { attributes: [...open] },
  ],
  'CASC-A08-F06': [
    'Column and panel appearance',
    'Column surface and border are tokens.',
    {
      attributes: [...open],
      props: {
        columnStyle: {
          surface:
            'color-mix(in srgb, var(--war-color-primary) 6%, var(--war-color-surface))',
        },
      },
    },
  ],
  'CASC-A08-F07': [
    'Option state styling',
    'Active and selected option colours are tokens.',
    {
      attributes: [...open],
      props: {
        stateStyles: {
          active:
            'color-mix(in srgb, var(--war-color-success) 25%, var(--war-color-surface))',
        },
      },
    },
  ],
  'CASC-A08-F08': [
    'Brand theme from a seed colour',
    'One seed colour generates the accent, border and state tokens.',
    {
      attributes: [...open],
      props: { brandColor: 'var(--war-color-success)' },
    },
  ],
  'CASC-A08-F09': [
    'Runtime theme switching',
    'The theme changes at run time, optionally with a transition.',
    {
      attributes: [['theme-transition', true]],
      actions: {
        Dark: (e) =>
          (e as unknown as { setTheme(t: string): void }).setTheme('dark'),
        Light: (e) =>
          (e as unknown as { setTheme(t: string): void }).setTheme('light'),
      },
    },
  ],
  'CASC-A08-F10': [
    'Scoped themes per instance',
    'Each instance keeps its own theme.',
    {
      attributes: [['theme', 'dark']],
      actions: {
        Accent: (e) =>
          tok(e, '--war-cascading-accent', 'var(--war-color-success)'),
      },
    },
  ],
  'CASC-A08-F11': [
    'Typography and icon tokens',
    'Font size and weight are tokens.',
    {
      attributes: [...open],
      actions: {
        Larger: (e) => tok(e, '--war-cascading-font-size', '1.2rem'),
        Bold: (e) => tok(e, '--war-cascading-font-weight', '700'),
      },
    },
  ],
  'CASC-A08-F12': [
    'Theme export and import',
    'A theme exports to versioned JSON and imports back.',
    {
      actions: { Tweak: (e) => tok(e, '--war-cascading-radius', '10px') },
      state: (e) => (e as unknown as { exportTheme(): string }).exportTheme(),
    },
  ],
};
