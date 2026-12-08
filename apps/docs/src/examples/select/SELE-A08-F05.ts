import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F05',
  'Paste splitting into multiple tokens',
  'Paste "dill, sage, chive" to create three tags.',
  {
    attributes: [['creatable', true], multi, ['token-separators', ',']],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Copy sample': () =>
        void navigator.clipboard?.writeText('dill, sage, chive'),
    },
  },
);
