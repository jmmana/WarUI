import { selectDemo } from '../../lib/select-demo-kit.js';

const letters = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot'];

export default selectDemo(
  'SELE-A04-F17',
  'Multi-Select Dynamic Updates Preserve Order',
  'Replacing the source keeps the selection; tag order is either the pick order or the source order.',
  {
    attributes: [
      ['label', 'Codes'],
      ['multiple', true],
    ],
    options: letters,
    props: {
      value: ['Delta', 'Alpha', 'Echo', 'Bravo'],
      tagOrder: 'selection',
    },
    state: (el) =>
      `tagOrder: ${String(el.tagOrder)} | value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Pick order': (el) => (el.tagOrder = 'selection'),
      'Source order': (el) => (el.tagOrder = 'list'),
      'Shuffle source': (el) =>
        (el.options = [...(el.options as string[])].reverse()),
      'Remove Echo from source': (el) =>
        (el.options = (el.options as string[]).filter((o) => o !== 'Echo')),
    },
  },
);
