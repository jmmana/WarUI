import { selectDemo, numbered, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A22-F11',
  "'Show selected only' toggle",
  'Show only what is chosen; unchecked rows stay until you toggle again.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: numbered,
    props: {
      showSelectedOnly: true,
      value: ['Item 3', 'Item 17', 'Item 42'],
    },
    events: ['war-selected-only-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
