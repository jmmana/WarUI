import { selectDemo } from '../../lib/select-demo-kit.js';

const topics = [
  'Accessibility',
  'Design',
  'Testing',
  'Performance',
  'Security',
  'Docs',
];

export default selectDemo(
  'SELE-A09-F19',
  'Template Context Object and State Flags',
  'The template context carries the state of each row, updated live.',
  {
    attributes: [
      ['label', 'Topic'],
      ['searchable', true],
    ],
    options: topics,
    props: {
      renderOption: (
        _: unknown,
        s: {
          label: string;
          active: boolean;
          selected: boolean;
          index: number;
          query: string;
        },
      ) =>
        `${s.index + 1}. ${s.label}${s.active ? ' [active]' : ''}${s.selected ? ' [selected]' : ''}${s.query ? ` [query ${s.query}]` : ''}`,
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
