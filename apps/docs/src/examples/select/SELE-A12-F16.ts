import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A12-F16',
  'Backspace removes the last tag',
  'Backspace removes the last chip, optionally after a second press.',
  {
    attributes: [
      ['label', 'Skills'],
      ['multiple', true],
      ['searchable', true],
    ],
    options: skills,
    props: { value: ['CSS', 'Go', 'Rust'] },
    actions: {
      confirm: (el) => (el.confirmBackspace = true),
      direct: (el) => (el.confirmBackspace = false),
      'keep chips': (el) => (el.keepTagsOnBackspace = true),
    },
    events: ['war-remove'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
