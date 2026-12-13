import type { CascadingSpec } from './cascading-select-specs.js';

const open = [['open', true]] as const;
const med = ['co', 'ant', 'med'];
const live = (e: Record<string, unknown>) => `live: ${String(e['live'])}`;

export const cascadingSpecsA07: Record<string, CascadingSpec> = {
  'CASC-A07-F01': [
    'Combobox semantics',
    'The field is a named combobox; expanded state and value text follow the popup.',
    { props: { value: med }, actions: { Open: (e) => e.show() } },
  ],
  'CASC-A07-F02': [
    'Tree and level semantics',
    'Options expose level, position, size and expanded state.',
    { attributes: [...open] },
  ],
  'CASC-A07-F03': [
    'Documented and remappable keyboard map',
    'The keyboard map is listed and can be remapped; conflicts are reported.',
    {
      attributes: [...open],
      props: { keymap: { expand: 'l', collapse: 'h' } },
      state: (e) =>
        `keys: ${JSON.stringify((e as unknown as { keymapHelp(): unknown }).keymapHelp())}`,
    },
  ],
  'CASC-A07-F04': [
    'Focus management on open and close',
    'Focus goes to search or the list on open and returns to the field on close.',
    {
      attributes: [
        ['show-search', true],
        ['focus-on-open', 'search'],
      ],
      actions: { Open: (e) => e.show(), Close: (e) => e.hide() },
    },
  ],
  'CASC-A07-F05': [
    'Active descendant model',
    'Focus stays on the field with an active descendant, or roves over options.',
    {
      attributes: [...open],
      actions: {
        Roving: (e) => {
          e['focusModel'] = 'roving';
        },
      },
    },
  ],
  'CASC-A07-F06': [
    'Announcements of levels and loading',
    'A live region announces levels, loading and results.',
    {
      attributes: [...open],
      actions: {
        Silence: (e) => {
          e['announce'] = false;
        },
      },
      state: live,
    },
  ],
  'CASC-A07-F07': [
    'Selected path text',
    'The announced path uses a configurable spoken separator.',
    { attributes: [...open, ['spoken-separator', ' then ']], state: live },
  ],
  'CASC-A07-F08': [
    'Multiple selection semantics',
    'Options expose aria-checked and a summary of the selection.',
    {
      attributes: [...open, ['multiple', true]],
      state: (e) => `summary: ${String(e['selectionSummary'])}`,
    },
  ],
  'CASC-A07-F09': [
    'Search results semantics',
    'Results state their count and a custom empty text.',
    {
      attributes: [
        ...open,
        ['show-search', true],
        ['no-results-text', 'Nothing matches'],
      ],
      actions: {
        'Search “med”': (e) => e.search('med'),
        'Search “zzz”': (e) => e.search('zzz'),
      },
    },
  ],
  'CASC-A07-F10': [
    'Visible focus and target size',
    'The focus ring and target size are tokens.',
    {
      actions: {
        'Larger targets': (e) =>
          (e as unknown as { setToken(n: string, v: string): void }).setToken(
            '--war-cascading-target-size',
            '3rem',
          ),
      },
    },
  ],
  'CASC-A07-F11': [
    'High contrast and forced colours',
    'Forced-colours rules apply automatically or can be forced.',
    { attributes: [...open, ['contrast-mode', 'forced']] },
  ],
  'CASC-A07-F12': [
    'Reduced motion and touch exploration',
    'Transitions stop when motion is reduced.',
    {
      actions: {
        Reduce: (e) => {
          e['motion'] = 'reduce';
        },
      },
    },
  ],
};
