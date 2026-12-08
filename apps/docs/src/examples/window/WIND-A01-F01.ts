import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F01',
  title: 'Open and close',
  description:
    'Open and close by property or method, with cancelable before-events.',
  expected:
    'Close it and open it again; with the box ticked the close is refused and logged.',
  events: ['war-before-open', 'war-open', 'war-before-close', 'war-close'],
  controls: [
    { name: 'veto', label: 'Refuse closing', type: 'checkbox', default: false },
  ],
  setup: ({ win, button, values }) => {
    win.addEventListener('war-before-close', (e) => {
      if (values.veto) e.preventDefault();
    });
    button('close()', () => win.close());
  },
});
