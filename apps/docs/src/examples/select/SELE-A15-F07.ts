import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F07',
  'Validation timing',
  'This one validates on blur: tab through without choosing.',
  {
    attributes: [
      ['required', true],
      ['validate-on', 'blur'],
    ],
  },
);
