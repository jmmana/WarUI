import { selectDemo, cities, later } from '../../lib/select-demo-kit.js';

let fail = false;

export default selectDemo(
  'SELE-A09-F16',
  'Loading and Error State Templates',
  'Loading shows skeleton rows; a failure shows your own message with retry.',
  {
    attributes: [['label', 'City']],
    props: {
      skeletonRows: 4,
      loader: () =>
        later(null, 1500).then(() => {
          if (fail) throw new Error('offline');
          return cities;
        }),
    },
    setup: (el) => {
      el.renderError = (retry: () => void) => {
        const button = el.ownerDocument.createElement('button');
        button.type = 'button';
        button.textContent = 'Server unreachable. Try again';
        button.onclick = () => {
          fail = false;
          retry();
        };
        return button;
      };
    },
    actions: {
      'fail next load': (el) => {
        fail = true;
        el.reload();
        el.show();
      },
    },
  },
);
