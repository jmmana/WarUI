import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A20-F06',
  'Group ordering and in-group sorting',
  'Groups and their options are ordered independently.',
  {
    options: food,
    props: { groupSort: 'asc' },
    actions: {
      'groups Z A': (el) => (el.groupSort = 'desc'),
      'sort options': (el) => (el.sort = 'asc'),
      source: (el) => (el.groupSort = 'source'),
    },
    state: (el) =>
      `order: ${(el.getSections() as { label: string; values: unknown[] }[]).map((s) => `${s.label || 'list'} [${s.values.join(', ')}]`).join(' | ')}`,
  },
);
