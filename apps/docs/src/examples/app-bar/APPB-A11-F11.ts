import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A11-F11',
  'Virtual keyboard avoidance',
  'A bottom bar hides while the on-screen keyboard shrinks the visual viewport.',
  {
    attributes: [
      ['position', 'bottom'],
      ['hide-on-keyboard', true],
    ],
    setup: ({ bar, log, button, doc }) => {
      bar.items = [
        { id: 'home', label: 'Home' },
        { id: 'search', label: 'Search' },
      ];
      const viewport = doc.defaultView!.visualViewport;
      viewport?.addEventListener('resize', () =>
        log(`data-keyboard=${bar.hasAttribute('data-keyboard')}`),
      );
      button('Check state', () =>
        log(`data-keyboard=${bar.hasAttribute('data-keyboard')}`),
      );
    },
    code: "bar.items = [{ id: 'home', label: 'Home' }, { id: 'search', label: 'Search' }];\nconst viewport = doc.defaultView!.visualViewport;\nviewport?.addEventListener('resize', () => log(`data-keyboard=${bar.hasAttribute('data-keyboard')}`));\nbutton('Check state', () => log(`data-keyboard=${bar.hasAttribute('data-keyboard')}`));",
  },
);
