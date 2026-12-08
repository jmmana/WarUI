import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A22-F17',
  'Custom action items in the list',
  'Command rows live in the list: arrows reach them, Enter runs them, the value is untouched.',
  {
    attributes: [['label', 'Label']],
    options: ['bug', 'docs', 'feature'],
    props: {
      actionItems: [{ id: 'manage', label: 'Manage labels…', icon: '⚙' }],
    },
    actions: {
      'add a top action': (el) =>
        (el.actionItems = [
          { id: 'any', label: 'Any label', position: 'start', keepOpen: true },
          { id: 'manage', label: 'Manage labels…', icon: '⚙' },
        ]),
    },
    events: ['war-action', 'war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
