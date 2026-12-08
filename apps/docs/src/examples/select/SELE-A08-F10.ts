import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F10',
  'Length and count limits for created values',
  'Entries need 3 to 8 characters and at most 3 tags.',
  {
    attributes: [
      ['creatable', true],
      multi,
      ['min-create-length', '3'],
      ['max-create-length', '8'],
      ['max-selected', '3'],
    ],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
