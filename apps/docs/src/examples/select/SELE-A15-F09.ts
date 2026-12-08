import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A15-F09',
  'Multi-select cardinality constraints',
  'At least two and at most four; block the extra ones or mark them invalid.',
  {
    attributes: [
      ['label', 'Skills'],
      ['multiple', true],
    ],
    form: true,
    options: skills,
    props: { minSelected: 2, maxSelected: 4, validateOn: 'always' },
    actions: {
      block: (el) => (el.maxBehavior = 'block'),
      'mark invalid': (el) => (el.maxBehavior = 'invalid'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
