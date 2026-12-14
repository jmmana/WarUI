import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA13: Record<string, PivotSpec> = {
  'PIVO-A13-F01': [
    'CSS custom property design tokens',
    'Every visual decision is a --war-pivot-* token. setToken overrides one on this instance without re-rendering and getResolvedTokens lists them all.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Set accent': (el: any) => {
          el.setToken('--war-pivot-accent', 'Mark');
        },
        Reset: (el: any) => {
          el.resetTokens();
        },
      },
      state: (el: any) => el.getResolvedTokens()['--war-pivot-accent'],
    },
  ],
  'PIVO-A13-F02': [
    'Built-in light theme',
    'The default light theme uses system colours; subtotals and grand totals have their own surface and weight.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Light: (el: any) => {
          el.setTheme('light');
        },
        'Zebra on': (el: any) => {
          el.styling = { zebra: true };
        },
      },
      state: (el: any) => el.getAttribute('data-war-theme'),
    },
  ],
  'PIVO-A13-F03': [
    'Built-in dark theme',
    'The dark theme sets the dark colour scheme and keeps scroll, selection and expansion when switched.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        theme: 'dark',
      },
      actions: {
        Dark: (el: any) => {
          el.setTheme('dark');
        },
        Light: (el: any) => {
          el.setTheme('light');
        },
      },
      state: (el: any) => el.getEffectiveTheme(),
    },
  ],
  'PIVO-A13-F04': [
    'High-contrast theme and forced-colors support',
    'The high-contrast theme widens borders through --war-pivot-hc-border-width and relies on system colours.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        theme: 'high-contrast',
      },
      actions: {
        'High contrast': (el: any) => {
          el.setTheme('high-contrast');
        },
      },
      state: (el: any) => el.style.getPropertyValue('--war-pivot-border-width'),
    },
  ],
  'PIVO-A13-F05': [
    'Runtime theme switching and system preference',
    'setTheme switches without losing state and fires theme-change once; auto follows prefers-color-scheme and prefers-contrast.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        theme: 'auto',
      },
      actions: {
        Dark: (el: any) => {
          el.setTheme('dark');
        },
        Auto: (el: any) => {
          el.setTheme('auto');
        },
      },
      state: (el: any) => el.getEffectiveTheme(),
    },
  ],
  'PIVO-A13-F06': [
    'Density modes',
    'compact, standard and comfortable change padding tokens and the minimum row height.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        density: 'standard',
      },
      actions: {
        Compact: (el: any) => {
          el.density = 'compact';
        },
        Comfortable: (el: any) => {
          el.density = 'comfortable';
        },
      },
      state: (el: any) => JSON.stringify(el.getDensity()),
    },
  ],
  'PIVO-A13-F07': [
    'Per-instance scoped theming',
    'Token overrides apply to one instance only; the other grids keep their values.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Scope accent': (el: any) => {
          el.setToken('--war-pivot-accent', 'Mark');
        },
      },
      state: (el: any) =>
        JSON.stringify(el.getResolvedTokens()['--war-pivot-accent']),
    },
  ],
  'PIVO-A13-F08': [
    'Totals and grand totals styling hooks',
    'Total cells expose the total-cell and grand-total-cell parts and take classes from styling.classes.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        styling: { classes: { 'grand-total-cell': 'gt' } },
      },
      actions: {
        'Add class': (el: any) => {
          el.styling = {
            classes: { 'total-cell': 'st', 'grand-total-cell': 'gt' },
          };
        },
      },
      state: (el: any) =>
        el.shadowRoot.querySelectorAll('td.gt').length + ' grand cells',
    },
  ],
  'PIVO-A13-F09': [
    'Header styling hooks',
    'Column and row headers take classes from styling.classes keyed by part name.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        styling: { classes: { 'column-header': 'ch', 'row-header': 'rh' } },
      },
      actions: {
        'Add class': (el: any) => {
          el.styling = {
            classes: { 'column-header': 'ch', 'row-header': 'rh' },
          };
        },
      },
      state: (el: any) =>
        el.shadowRoot.querySelectorAll('th.ch').length + ' column headers',
    },
  ],
  'PIVO-A13-F10': [
    'Hierarchy level styling hooks',
    'Row headers get a level-N part and a class from styling.levelClasses.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rows: ['region', 'category'],
        defaultExpandDepth: 2,
        styling: { levelClasses: ['lv0', 'lv1'] },
      },
      actions: {
        'Level classes': (el: any) => {
          el.styling = { levelClasses: ['a', 'b'] };
        },
      },
      state: (el: any) =>
        el
          .getStylingContract()
          .present.filter((p: string) => p.startsWith('level-'))
          .join(','),
    },
  ],
  'PIVO-A13-F11': [
    'Value cell class hooks per measure',
    'styling.measureClasses maps a measure caption to a class on its value cells.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        styling: { measureClasses: { 'revenue (sum)': 'm-rev' } },
      },
      actions: {
        'Map class': (el: any) => {
          el.styling = { measureClasses: { 'revenue (sum)': 'm-rev' } };
        },
      },
      state: (el: any) =>
        el.shadowRoot.querySelectorAll('td.m-rev').length + ' cells',
    },
  ],
  'PIVO-A13-F12': [
    'Interactive state tokens',
    'Focus ring, hover, selection and drag surfaces are tokens.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Focus ring': (el: any) => {
          el.setToken('--war-pivot-focus-ring', 'Mark');
        },
      },
      state: (el: any) => el.getResolvedTokens()['--war-pivot-focus-ring'],
    },
  ],
  'PIVO-A13-F13': [
    'Custom theme authoring',
    'defineTheme registers a named theme over a base theme and reports unknown tokens.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Define: (el: any) => {
          (window as any).__r = JSON.stringify(
            el.constructor.defineTheme(
              'brand',
              { '--war-pivot-accent': 'Mark' },
              'dark',
            ).unknown,
          );
          el.setTheme('brand');
        },
      },
      state: (el: any) =>
        el.getEffectiveTheme() + ' ' + String((window as any).__r ?? ''),
    },
  ],
  'PIVO-A13-F14': [
    'Right-to-left and logical property styling',
    'The stylesheet uses logical properties only, so dir=rtl mirrors the grid.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        RTL: (el: any) => {
          el.setAttribute('dir', 'rtl');
        },
        LTR: (el: any) => {
          el.setAttribute('dir', 'ltr');
        },
      },
      state: (el: any) => el.getAttribute('dir') ?? 'ltr',
    },
  ],
  'PIVO-A13-F15': [
    'Motion and reduced-motion tokens',
    'motion auto follows prefers-reduced-motion; on and off force it. Duration and easing are tokens.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        styling: { motion: 'auto' },
      },
      actions: {
        'Motion off': (el: any) => {
          el.styling = { motion: 'off' };
        },
        'Motion auto': (el: any) => {
          el.styling = { motion: 'auto' };
        },
      },
      state: (el: any) => el.getAttribute('data-motion'),
    },
  ],
  'PIVO-A13-F16': [
    'Print stylesheet and print theme',
    'Print rules remove the scroll box, repeat headers and keep rows together.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Light for print': (el: any) => {
          el.setTheme('light');
        },
      },
      state: (el: any) => 'print rules active in @media print',
    },
  ],
  'PIVO-A13-F17': [
    'Stable styling API contract and part names',
    'getStylingContract lists the documented parts and the ones present in the grid.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        List: (el: any) => {
          (window as any).__c = el.getStylingContract().present.join(',');
        },
      },
      state: (el: any) => String((window as any).__c ?? ''),
    },
  ],
  'PIVO-A13-F18': [
    'CSS cascade layer isolation',
    'All component styles live in the war-pivot cascade layer, so unlayered host CSS always wins.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Layer: (el: any) => {
          (window as any).__l = el.getStylingContract().layer;
        },
      },
      state: (el: any) => String((window as any).__l ?? ''),
    },
  ],
  'PIVO-A13-F19': [
    'Unstyled and headless mode',
    'styling.unstyled drops the visual styles and keeps the markup and behaviour.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        styling: { unstyled: true },
      },
      actions: {
        Unstyled: (el: any) => {
          el.styling = { unstyled: true };
        },
        Styled: (el: any) => {
          el.styling = {};
        },
      },
      state: (el: any) =>
        el.hasAttribute('data-unstyled') ? 'unstyled' : 'styled',
    },
  ],
  'PIVO-A13-F20': [
    'Zero-runtime styling and CSP compliance',
    'The rendered tree has no inline style attributes and no style elements.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Audit: (el: any) => {
          (window as any).__a = JSON.stringify(el.auditStyles());
        },
      },
      state: (el: any) => String((window as any).__a ?? ''),
    },
  ],
  'PIVO-A13-F21': [
    'Figma-aligned token documentation and DTCG export',
    'exportDesignTokens returns the tokens as Design Tokens Community Group JSON.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Export: (el: any) => {
          (window as any).__d = Object.keys(el.exportDesignTokens()).join(',');
        },
      },
      state: (el: any) => String((window as any).__d ?? ''),
    },
  ],
};
