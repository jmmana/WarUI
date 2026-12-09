import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F04',
  'Pluralized selected-count summary',
  'The summary uses the plural form of the count.',
  {
    attributes: [
      ['multiple', true],
      ['tag-display', 'summary'],
    ],
    options: plain,
    props: {
      messages: { summary: { one: '{count} herb', other: '{count} herbs' } },
      value: ['Mint'],
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
