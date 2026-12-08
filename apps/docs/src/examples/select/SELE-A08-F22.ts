import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F22',
  'Combobox free-text mode',
  'Whatever is typed becomes the value, listed or not.',
  {
    attributes: [['free-text', true]],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
