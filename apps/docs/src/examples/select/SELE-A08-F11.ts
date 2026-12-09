import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F11',
  'Conditional creation (canCreate)',
  'Only hashtags can be created.',
  {
    attributes: [['creatable', true]],
    options: plain,
    props: { canCreate: (text: string) => text.startsWith('#') },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
