import { selectDemo, multi, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A22-F19',
  'Sticky header and footer with virtualized list',
  'Header and footer stay put while 10,000 virtual rows scroll.',
  {
    attributes: [multi, ['label', 'Rows'], ['virtual', true]],
    options: many,
    props: { showClearAll: true, selectAll: true, confirmSelection: true },
    actions: {
      'short list': (el) =>
        el.style.setProperty('--war-select-max-height', '8rem'),
      'tall list': (el) =>
        el.style.setProperty('--war-select-max-height', '20rem'),
    },
    state: (el) => `chosen: ${String((el.getValue() as unknown[]).length)}`,
  },
);
