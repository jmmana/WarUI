import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F21',
  'Read-Only and Disabled Chip Display',
  'Read-only chips have no remove buttons.',
  {
    attributes: [multi, ['readonly', true]],
    options: plain,
    props: { value: ['Basil', 'Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Toggle read-only': (el) => (el.readonly = !el.readonly),
      'Toggle disabled': (el) => (el.disabled = !el.disabled),
    },
  },
);
