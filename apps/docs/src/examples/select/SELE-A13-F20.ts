import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A13-F20',
  'Reduced motion',
  'With reduced motion in the system the popup and chips do not animate.',
  {
    attributes: [
      ['label', 'Skills'],
      ['multiple', true],
    ],
    options: skills,
    props: { tagAnimation: 'scale' },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
