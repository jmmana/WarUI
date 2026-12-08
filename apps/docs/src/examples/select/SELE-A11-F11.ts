import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A11-F11',
  'Open on Focus',
  'Tabbing into a field opens it; closing does not reopen it.',
  {
    attributes: [['label', 'Skill']],
    options: skills,
    props: { openOnFocus: 'keyboard' },
    setup: (el, target) => {
      const before = el.ownerDocument.createElement('input');
      before.placeholder = 'Focus here, then press Tab';
      target.prepend(before);
    },
    actions: {
      off: (el) => (el.openOnFocus = 'off'),
      keyboard: (el) => (el.openOnFocus = 'keyboard'),
      'focus()': (el) => ((el.openOnFocus = 'any'), el.focus()),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
