import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F23',
  'Secondary Actions Inside Options',
  'Small controls inside options report war-option-action without selecting (keyboard: Alt+E, Alt+D).',
  {
    attributes: [['label', 'View']],
    options: ['My issues', 'Recent', 'Starred'],
    props: {
      optionActions: [
        { id: 'edit', label: 'Edit', icon: '✎', shortcut: 'e' },
        { id: 'delete', label: 'Delete', icon: '🗑', shortcut: 'd' },
      ],
    },
    events: ['war-option-action', 'war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
