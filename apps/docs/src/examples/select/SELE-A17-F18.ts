import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F18',
  'Validation State Theming',
  'status and invalid state restyle border, icon and helper text; never colour alone.',
  {
    attributes: [
      ['label', 'Plan'],
      ['hint', 'Choose a plan'],
    ],
    options: ['Free', 'Pro', 'Team'],
    actions: {
      warning: (el) => (el.status = 'warning'),
      success: (el) => (el.status = 'success'),
      error: (el) => (el.error = 'Plan is required'),
      default: (el) => {
        el.status = 'default';
        el.error = '';
      },
    },
    state: (el) => `status: ${String(el.status)}`,
  },
);
