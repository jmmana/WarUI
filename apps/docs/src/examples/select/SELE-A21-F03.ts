import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F03',
  'Per-option hidden flag',
  'A retired value can stay in the trigger, appear in the list or be cleared.',
  {
    options: [
      { value: 'fax', label: 'Fax', hidden: true },
      { value: 'mail', label: 'Mail' },
    ],
    props: { value: 'fax' },
    actions: {
      'show in list': (el) => (el.hiddenSelectedDisplay = 'list'),
      'clear it': (el) => (el.hiddenSelectedDisplay = 'clear'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
