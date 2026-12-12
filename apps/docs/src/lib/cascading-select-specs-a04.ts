import type { CascadingSpec } from './cascading-select-specs.js';

const med = ['co', 'ant', 'med'];
const two = [med, ['mx', 'jal', 'gdl']];

export const cascadingSpecsA04: Record<string, CascadingSpec> = {
  'CASC-A04-F01': [
    'Path display',
    'The closed field shows the whole path with a configurable separator.',
    {
      props: { value: med },
      actions: {
        'Use >': (e) => {
          e['separator'] = '>';
        },
        'Hide path': (e) => {
          e['showPath'] = false;
        },
      },
    },
  ],
  'CASC-A04-F02': [
    'Leaf-only display',
    'Only the last label is shown; the value keeps the whole path.',
    { props: { value: med, displayMode: 'leaf' } },
  ],
  'CASC-A04-F03': [
    'Custom display renderer',
    'A function draws the field text from the path labels.',
    {
      props: {
        value: med,
        displayRender: (labels: string[]) =>
          `${labels.length} levels: ${labels.at(-1)}`,
      },
    },
  ],
  'CASC-A04-F04': [
    'Tags for multiple values',
    'Each chosen path is a removable tag.',
    { attributes: [['multiple', true]], props: { value: two } },
  ],
  'CASC-A04-F05': [
    'Overflow tag count',
    'Tags beyond the limit collapse into a count.',
    {
      attributes: [
        ['multiple', true],
        ['max-tag-count', '1'],
      ],
      props: { value: [...two, ['co', 'cun', 'bog']] },
    },
  ],
  'CASC-A04-F06': [
    'Placeholder and empty state',
    'The placeholder is not a value and disappears on selection.',
    {
      attributes: [['placeholder', 'Nothing chosen yet']],
      actions: { 'Pick one': (e) => e.setValue(med), Clear: (e) => e.clear() },
    },
  ],
  'CASC-A04-F07': [
    'Truncation and tooltips',
    'Long paths truncate with a tooltip, wrap or clamp to lines.',
    {
      attributes: [['truncate', true]],
      props: { value: med },
      actions: {
        Wrap: (e) => {
          e['wrap'] = true;
        },
        'Two lines': (e) => {
          e['maxLines'] = 2;
        },
      },
    },
  ],
  'CASC-A04-F08': [
    'Separator and level formatting',
    'Level and path formatters shape the field text.',
    {
      props: {
        value: med,
        levelFormat: (l: string, i: number) => `${i + 1}.${l}`,
        formatPath: (l: string[]) => l.join(' | '),
      },
    },
  ],
  'CASC-A04-F09': [
    'Icons and affixes',
    'Prefix and suffix slots and an arrow part frame the field.',
    {
      props: { value: ['x'] },
      options: [{ value: 'x', label: 'Pinned', icon: '📌' }],
    },
  ],
  'CASC-A04-F10': [
    'Size and variants',
    'Three sizes, several variants and block width.',
    {
      actions: {
        Small: (e) => {
          e['size'] = 'sm';
        },
        Large: (e) => {
          e['size'] = 'lg';
        },
        Filled: (e) => {
          e['variant'] = 'filled';
        },
        Block: (e) => {
          e['block'] = true;
        },
      },
    },
  ],
  'CASC-A04-F11': [
    'Status states',
    'Error and warning states with a message linked to the field.',
    {
      attributes: [
        ['status', 'error'],
        ['status-message', 'Pick a place'],
      ],
      actions: {
        Warning: (e) => {
          e['status'] = 'warning';
        },
      },
    },
  ],
  'CASC-A04-F12': [
    'Read-only and disabled',
    'Read-only blocks changes but keeps focus; disabled blocks both.',
    {
      attributes: [['readonly', true]],
      props: { value: med },
      actions: {
        Editable: (e) => {
          e['readOnly'] = false;
        },
        Disable: (e) => {
          e['disabled'] = true;
        },
      },
    },
  ],
};
