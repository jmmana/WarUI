import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A12-F15',
  'Ctrl/Cmd+A select all and deselect all',
  'Ctrl or Cmd+A selects the enabled matches, and again clears them.',
  {
    attributes: [
      ['label', 'Tags'],
      ['multiple', true],
      ['searchable', true],
    ],
    options: [...skills, { value: 'x', label: 'COBOL', disabled: true }],
    actions: {
      'limit 3': (el) => (el.maxSelected = 3),
      'no limit': (el) => (el.maxSelected = 0),
      'shortcut off': (el) => (el.disableShortcuts = true),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
