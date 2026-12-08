import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A18-F13',
  'RTL keyboard navigation for tags and caret',
  'From the field, the arrow pointing at the chips reaches the last one in both directions.',
  {
    attributes: [
      ['label', 'Skills'],
      ['multiple', true],
      ['searchable', true],
    ],
    options: skills,
    props: { value: ['CSS', 'Docker', 'Go', 'HTML'] },
    actions: {
      rtl: (el) => (el.dir = 'rtl'),
      ltr: (el) => (el.dir = 'ltr'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
