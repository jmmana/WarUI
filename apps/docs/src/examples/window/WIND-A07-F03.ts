import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F03',
  title: 'Focus management',
  description:
    'Focus lands on the first control, returns to the opener on close and is trapped only in modals.',
  expected:
    'Open from the button, tab around, close: focus returns to the button.',
  windows: [
    {
      open: false,
      modal: true,
      content: '<input aria-label="First"><button>Second</button>',
    },
  ],
  setup: ({ win, button }) => {
    button('Open modal', () => win.show('user'));
  },
});
