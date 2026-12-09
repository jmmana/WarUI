import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F25',
  'Form reset versus persisted state',
  'Reset goes to the default value or to the stored one.',
  {
    attributes: [['label', 'Size']],
    options: ['S', 'M', 'L'],
    form: true,
    props: {
      defaultValue: 'M',
      persistKey: 'war-docs-A30-F25',
      persistAdapter: 'memory',
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Reset to default': (el) => (el.resetTarget = 'default'),
      'Reset to persisted': (el) => (el.resetTarget = 'persisted'),
      'Clear storage on reset': (el) => (el.clearOnReset = true),
      'reset()': (el) => el.reset(),
    },
  },
);
