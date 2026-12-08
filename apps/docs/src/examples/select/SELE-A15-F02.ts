import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A15-F02',
  'Multi-value serialization as repeated entries',
  'Each chosen value is its own form entry, in the order chosen.',
  {
    attributes: [
      ['label', 'Interests'],
      ['multiple', true],
    ],
    form: true,
    options: skills,
    props: { value: ['CSS', 'Go'] },
    actions: {
      single: (el) => (el.multiple = false),
      multiple: (el) => (el.multiple = true),
    },
  },
);
