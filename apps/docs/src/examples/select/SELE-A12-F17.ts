import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A12-F17',
  'Tag focus navigation with ArrowLeft/ArrowRight and Delete',
  'Left arrow walks onto the chips, Delete removes, Escape returns.',
  {
    attributes: [
      ['label', 'Skills'],
      ['multiple', true],
    ],
    options: skills,
    props: {
      value: ['CSS', 'Docker', 'Go', 'HTML', 'Rust'],
      tagNavigation: 'arrows',
    },
    actions: {
      rtl: (el) => (el.dir = 'rtl'),
      ltr: (el) => (el.dir = 'ltr'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
