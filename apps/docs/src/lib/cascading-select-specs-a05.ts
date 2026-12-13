import type { CascadingSpec } from './cascading-select-specs.js';

const open = [
  ['open', true],
  ['show-search', true],
] as const;

export const cascadingSpecsA05: Record<string, CascadingSpec> = {
  'CASC-A05-F01': [
    'Search across all levels',
    'Typing searches every level and lists matches as paths.',
    {
      attributes: [...open],
      actions: {
        'Search “med”': (e) => e.search('med'),
        Clear: (e) => e.search(''),
      },
      state: (e) => `search: ${String(e['searchText'])}`,
    },
  ],
  'CASC-A05-F02': [
    'Match highlighting',
    'Matches are highlighted, ignoring case and accents.',
    {
      attributes: [...open, ['highlight', true]],
      actions: { 'Search “MEDELLIN”': (e) => e.search('MEDELLIN') },
    },
  ],
  'CASC-A05-F03': [
    'Result path display',
    'Results show their path with a chosen separator, or only the leaf.',
    {
      attributes: [...open, ['result-separator', ' › ']],
      actions: {
        'Search “bog”': (e) => e.search('bog'),
        'Leaf only': (e) => {
          e['resultPath'] = false;
        },
      },
    },
  ],
  'CASC-A05-F04': [
    'Custom filter function',
    'A function or fuzzy matching replaces the default match.',
    {
      attributes: [...open, ['fuzzy', true]],
      actions: { 'Search “mdl”': (e) => e.search('mdl') },
    },
  ],
  'CASC-A05-F05': [
    'Search scope',
    'Search can use other fields and only leaves.',
    {
      attributes: [...open, ['search-leaves-only', true]],
      actions: { 'Search “col”': (e) => e.search('col') },
    },
  ],
  'CASC-A05-F06': [
    'Result limit and ordering',
    'Results can be limited and sorted.',
    {
      attributes: [...open, ['result-limit', '2'], ['sort-results', true]],
      actions: { 'Search “a”': (e) => e.search('a') },
    },
  ],
  'CASC-A05-F07': [
    'Keyboard movement across columns',
    'Arrows move in a column and between levels; direction follows the layout.',
    {
      attributes: [['open', true]],
      actions: {
        RTL: (e) => {
          e['dir'] = 'rtl';
        },
      },
      state: (e) =>
        `active: ${String((e['activeNode'] as { label?: string } | undefined)?.label)}`,
    },
  ],
  'CASC-A05-F08': [
    'Type-ahead in a column',
    'Typing letters jumps to a matching option in the column.',
    {
      attributes: [
        ['open', true],
        ['type-ahead-delay', '800'],
      ],
      state: (e) =>
        `active: ${String((e['activeNode'] as { label?: string } | undefined)?.label)}`,
    },
  ],
  'CASC-A05-F09': [
    'Home, End and paging keys',
    'Home, End, PageUp and PageDown move in larger steps.',
    {
      attributes: [
        ['open', true],
        ['page-size', '2'],
      ],
      state: (e) =>
        `active: ${String((e['activeNode'] as { label?: string } | undefined)?.label)}`,
    },
  ],
  'CASC-A05-F10': [
    'Enter, Space and Escape',
    'Enter selects, Space toggles in multiple mode, Escape steps back or closes.',
    {
      attributes: [
        ['open', true],
        ['escape-behavior', 'back'],
      ],
    },
  ],
  'CASC-A05-F11': [
    'Search in multiple mode',
    'Search keeps its text and Shift+Enter checks every match.',
    {
      attributes: [
        ...open,
        ['multiple', true],
        ['keep-search', true],
        ['select-all-matches', true],
      ],
      actions: { 'Search “e”': (e) => e.search('e') },
    },
  ],
  'CASC-A05-F12': [
    'Recent and frequent suggestions',
    'Recent choices are remembered and can be cleared.',
    {
      attributes: [['open', true]],
      actions: {
        'Clear recent': (e) =>
          (e as unknown as { clearRecent(): void }).clearRecent(),
      },
      state: (e) =>
        `recent: ${JSON.stringify((e['recent'] as { label: string }[]).map((n) => n.label))}`,
    },
  ],
};
