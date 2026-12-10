import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A05-F19',
  'Persist float geometry in layouts',
  'Floating panels live in the layout, so saving and loading it restores their place.',
  {
    setup: ({ s, log, button }) => {
      s.float('search', { x: 30, y: 30, width: 280, height: 170 });
      button('Save layout', () =>
        log(JSON.stringify(s.getLayout()?.['floating'])),
      );
      button('Reload saved layout', () => {
        s.layout = s.getLayout();
      });
    },
    code: "s.float('search', { x: 30, y: 30, width: 280, height: 170 });\nbutton('Save layout', () => log(JSON.stringify(s.getLayout()?.['floating'])));\nbutton('Reload saved layout', () => { s.layout = s.getLayout(); });",
  },
);
