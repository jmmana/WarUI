import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F06',
  title: 'State attributes',
  description:
    'data-active, data-window-state, data-shown and friends let CSS react without scripts.',
  expected: 'Change the state and watch the attributes.',
  setup: ({ win, button, log }) => {
    const read = () =>
      log(
        [...win.attributes]
          .map((a) => a.name)
          .filter((n) => n.startsWith('data-'))
          .map((n) => `${n}=${win.getAttribute(n)}`)
          .join(' '),
      );
    button('Read', read);
    button('Maximize', () => {
      win.maximize();
      read();
    });
    button('Restore', () => {
      win.restore();
      read();
    });
  },
});
