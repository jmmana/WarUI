import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A13-F12',
  'Multi-select semantics and accessible selected-value tags',
  'A multiselectable list with named remove buttons and a counted overflow.',
  {
    attributes: [
      ['label', 'Skills'],
      ['multiple', true],
    ],
    options: skills,
    props: { value: ['CSS', 'Go'] },
    actions: {
      'max 1 chip': (el) => (el.maxTags = 1),
      'all chips': (el) => (el.maxTags = 0),
      'close on select': (el) => (el.closeOnSelect = true),
      'stay open': (el) => (el.closeOnSelect = false),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
