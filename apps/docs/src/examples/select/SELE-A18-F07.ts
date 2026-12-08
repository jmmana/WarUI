import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F07',
  'Collation options: numeric, sensitivity, caseFirst',
  'Numeric collation puts 2 before 10.',
  {
    attributes: [
      ['label', 'Version'],
      ['sort', 'asc'],
    ],
    options: ['v10', 'v2', 'v1'],
    props: { collation: { numeric: true } },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      Numeric: (el) => (el.collation = { numeric: true }),
      Text: (el) => (el.collation = {}),
    },
  },
);
