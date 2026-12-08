import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F15',
  'Empty-State Templates: No Options vs No Results',
  'Search for "zz", or remove all options.',
  {
    attributes: [['searchable', true]],
    options: plain,
    props: {
      renderEmpty: (query: string) =>
        query ? `Nothing matches ${query}` : 'The pantry is empty',
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Remove options': (el) => (el.options = []),
      Restore: (el) => (el.options = plain),
    },
  },
);
