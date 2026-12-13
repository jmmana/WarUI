import {
  cascadingGeo,
  cascadingTree,
  type CascadingElement,
} from './cascading-select-kit.js';
import type { CascadingSpec } from './cascading-select-specs.js';

const openIt = (e: CascadingElement) => e.show();
const flat = [
  { id: 1, label: 'Fruit' },
  { id: 2, label: 'Apple', parent: 1 },
  { id: 3, label: 'Pear', parent: 1 },
  { id: 4, label: 'Vegetable' },
  { id: 5, label: 'Leek', parent: 4 },
  { id: 6, label: 'Orphan', parent: 99 },
];

export const cascadingSpecsA01: Record<string, CascadingSpec> = {
  'CASC-A01-F01': [
    'Nested options',
    'Each option may hold children to any depth; the popup shows one level per step.',
    {
      attributes: [['open', true]],
      actions: {
        Open: openIt,
        'Deeper tree': (e) => e.setOptions(cascadingTree(4, 2)),
      },
    },
  ],
  'CASC-A01-F02': [
    'Flat list with parent ids',
    'A flat list with a parent column builds the same tree; orphans are reported.',
    {
      options: flat,
      props: { idField: 'id', parentField: 'parent' },
      events: ['war-dataerror'],
      state: (e) =>
        `problems: ${JSON.stringify((e as unknown as { problems: { kind: string }[] }).problems.map((p) => p.kind))}`,
    },
  ],
  'CASC-A01-F03': [
    'Field mapping',
    'Maps label, value and children names so existing data works unchanged.',
    {
      options: [{ id: 'a', name: 'Alpha', kids: [{ id: 'b', name: 'Beta' }] }],
      props: { labelField: 'name', valueField: 'id', childrenField: 'kids' },
    },
  ],
  'CASC-A01-F04': [
    'Selectable levels',
    'Only the chosen levels can be selected; the others only open the next column.',
    {
      props: { selectableLevels: [1, 2] },
      actions: {
        'Leaf only': (e) => {
          e['selectableLevels'] = undefined;
          e['leafOnly'] = true;
        },
      },
    },
  ],
  'CASC-A01-F05': [
    'Uneven depth',
    'Branches of different depths share one tree; arrows show only where children exist.',
    {
      options: [
        {
          value: 'a',
          label: 'Short',
          children: [{ value: 'a1', label: 'Leaf' }],
        },
        {
          value: 'b',
          label: 'Long',
          children: [
            {
              value: 'b1',
              label: 'Two',
              children: [
                {
                  value: 'b2',
                  label: 'Three',
                  children: [{ value: 'b3', label: 'Four' }],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  'CASC-A01-F06': [
    'Option groups and headings',
    'Options carry a group name; headings and separators divide the column.',
    {
      options: [
        { value: 'a', label: 'Apple', group: 'Fruit' },
        { value: 'p', label: 'Pear', group: 'Fruit' },
        { value: 'l', label: 'Leek', group: 'Vegetables' },
      ],
      props: { groupBy: 'group' },
    },
  ],
  'CASC-A01-F07': [
    'Icons, descriptions and badges',
    'Options can show an icon, a description and a badge.',
    {
      options: [
        {
          value: 'a',
          label: 'Inbox',
          icon: '✉',
          description: 'New mail',
          badge: '3',
        },
        { value: 'b', label: 'Sent', icon: '➤' },
      ],
    },
  ],
  'CASC-A01-F08': [
    'Custom option templates',
    'A template function draws each option.',
    { props: { optionTemplate: (n: { label: string }) => `★ ${n.label}` } },
  ],
  'CASC-A01-F09': [
    'Option tooltips and metadata',
    'Options expose a title and free metadata.',
    {
      options: [
        { value: 'a', label: 'Hover me', title: 'A tooltip', meta: { id: 7 } },
      ],
    },
  ],
  'CASC-A01-F10': [
    'Disabled options and branches',
    'Disabled options explain why and cannot be chosen.',
    { attributes: [['open', true]] },
  ],
  'CASC-A01-F11': [
    'Rule-based visibility',
    'A visibleWhen rule hides options for the current context.',
    {
      props: {
        context: { admin: false },
        visibleWhen: (raw: Record<string, unknown>, ctx: unknown) =>
          !raw['admin'] || (ctx as { admin: boolean }).admin,
      },
      options: [
        { value: 'a', label: 'Public' },
        { value: 'b', label: 'Admins only', admin: true },
      ],
      actions: {
        'Become admin': (e) => {
          e['context'] = { admin: true };
        },
      },
    },
  ],
  'CASC-A01-F12': [
    'Data validation',
    'Duplicates, missing labels and bad fields are reported in dataerror.',
    {
      options: [
        { value: 1, label: 'One' },
        { value: 1, label: 'Again' },
      ],
      events: ['war-dataerror'],
    },
  ],
};
void cascadingGeo;
