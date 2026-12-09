import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F04',
  'Debounced search event',
  'Typing fast emits one search.',
  {
    options: plain,
    attributes: [['searchable', true]],
    props: { searchDebounce: 300 },
    events: ['war-search'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
