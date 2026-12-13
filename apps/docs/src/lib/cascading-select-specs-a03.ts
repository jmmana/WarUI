import type { CascadingSpec } from './cascading-select-specs.js';

const multi = [
  ['multiple', true],
  ['open', true],
] as const;

export const cascadingSpecsA03: Record<string, CascadingSpec> = {
  'CASC-A03-F01': [
    'Single path selection',
    'The value is the array of ancestor values down to the chosen option.',
    { attributes: [['open', true]] },
  ],
  'CASC-A03-F02': [
    'Value formats',
    'The value can be a path, a leaf, an object or a string, without changing the selection.',
    {
      props: { value: ['co', 'ant', 'med'] },
      actions: {
        Path: (e) => {
          e['valueMode'] = 'path';
          e['value'] = ['co', 'ant', 'med'];
        },
        Leaf: (e) => {
          e['valueMode'] = 'leaf';
          e['value'] = 'med';
        },
        String: (e) => {
          e['valueMode'] = 'string';
          e['value'] = 'co/ant/med';
        },
      },
    },
  ],
  'CASC-A03-F03': [
    'Select at any level',
    'With change-on-select a parent can be chosen and the value updates at each click.',
    {
      attributes: [
        ['open', true],
        ['change-on-select', true],
        ['close-on-select', 'false'],
      ],
    },
  ],
  'CASC-A03-F04': [
    'Multiple selection',
    'Several paths can be checked, listed as tags and removed one by one.',
    { attributes: [...multi] },
  ],
  'CASC-A03-F05': [
    'Parent and child propagation',
    'Checking a parent checks its leaves; partly checked parents are indeterminate.',
    {
      attributes: [...multi],
      actions: {
        Strict: (e) => {
          e['checkStrictly'] = true;
        },
      },
    },
  ],
  'CASC-A03-F06': [
    'Check strategy',
    'The value holds the leaves, the highest checked parents, or every checked node.',
    {
      attributes: [...multi],
      actions: {
        Child: (e) => {
          e['checkStrategy'] = 'child';
        },
        Parent: (e) => {
          e['checkStrategy'] = 'parent';
        },
        All: (e) => {
          e['checkStrategy'] = 'all';
        },
      },
    },
  ],
  'CASC-A03-F07': [
    'Selection limits',
    'No more than max-selected paths can be chosen; limitreached reports the attempt.',
    { attributes: [...multi, ['max-selected', '2']] },
  ],
  'CASC-A03-F08': [
    'Clear and reset',
    'Clear empties the value; reset returns to the default.',
    {
      attributes: [['clearable', true]],
      props: { defaultValue: ['mx', 'jal', 'gdl'] },
      actions: { Clear: (e) => e.clear(), Reset: (e) => e.reset() },
    },
  ],
  'CASC-A03-F09': [
    'Default and controlled value',
    'A default seeds the value; a controlled select changes only when the host updates it.',
    {
      props: { defaultValue: ['co', 'cun', 'bog'] },
      actions: {
        Controlled: (e) => {
          e['controlled'] = true;
        },
        'Set by host': (e) => e.setValue(['mx', 'jal', 'gdl']),
      },
    },
  ],
  'CASC-A03-F10': [
    'Required and validity',
    'Required is enforced, custom rules can be added and the message is linked to the field.',
    {
      form: true,
      attributes: [['required', true]],
      props: {
        validators: [
          (v: unknown) =>
            (v as string[] | null)?.[0] === 'mx' ? 'Mexico is closed' : null,
        ],
      },
      actions: {
        Validate: (e) =>
          void (e as unknown as { reportValidity(): boolean }).reportValidity(),
      },
    },
  ],
  'CASC-A03-F11': [
    'Value resolving from a partial value',
    'A leaf value is resolved to its full path; ambiguous leaves are listed.',
    {
      options: [
        { value: 'a', label: 'A', children: [{ value: 'x', label: 'X' }] },
        { value: 'b', label: 'B', children: [{ value: 'x', label: 'X' }] },
      ],
      props: { valueMode: 'leaf', value: 'x' },
    },
  ],
  'CASC-A03-F12': [
    'Select-all and branch shortcuts',
    'Select a whole branch or every leaf with one call.',
    {
      attributes: [...multi, ['show-select-all', true]],
      actions: {
        'Select Mexico': (e) =>
          (e as unknown as { selectBranch(p: string[]): void }).selectBranch([
            'mx',
          ]),
        'Select all': (e) =>
          (e as unknown as { selectAll(): void }).selectAll(),
      },
    },
  ],
};
