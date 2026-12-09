import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F12',
  'Reset and history of views',
  'Go back through earlier views or reset.',
  {
    setup: ({ s, log, button }) => {
      button('Zoom in', () => s.setView({ zoom: s.getView().zoom * 2 }));
      button('Back', () =>
        log(`had history: ${s.back()}, zoom ${s.getView().zoom}`),
      );
      button('Reset', () => s.reset());
    },
    code: "button('Zoom in', () => s.setView({ zoom: s.getView().zoom * 2 }));\nbutton('Back', () => log(`had history: ${s.back()}, zoom ${s.getView().zoom}`));\nbutton('Reset', () => s.reset());",
  },
);
