import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F12',
  'Custom created option factory',
  'createOption builds an object option with a badge.',
  {
    attributes: [['creatable', true], multi],
    options: plain,
    props: {
      createOption: (text: string) => ({
        value: text.toLowerCase(),
        label: text,
        badge: 'new',
      }),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    events: ['war-create'],
  },
);
