import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A12-F13',
  'Multi-select toggling with Space and Enter',
  'Space toggles and stays open; Enter can toggle, toggle and close, or only close.',
  {
    attributes: [
      ['label', 'Skills'],
      ['multiple', true],
    ],
    options: skills,
    actions: {
      'Enter toggles': (el) => (el.enterBehavior = 'toggle'),
      'toggle and close': (el) => (el.enterBehavior = 'toggle-close'),
      'only close': (el) => (el.enterBehavior = 'close'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
