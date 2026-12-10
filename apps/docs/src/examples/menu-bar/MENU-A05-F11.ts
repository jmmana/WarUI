import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A05-F11',
  'Hybrid input detection',
  'The bar tracks whether touch or a pointer was used last and opens on hover only for pointers.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.addEventListener('input-change', (e) =>
        log('input ' + e.detail.mode),
      );
      button('Force touch', () => {
        bar.inputMode = 'touch';
        log(bar.getInputMode());
      });
      button('Auto', () => {
        bar.inputMode = 'auto';
        log(bar.getInputMode());
      });
      void stage;
    },
    code: "bar.addEventListener('input-change', (e) => log('input ' + e.detail.mode));\nbutton('Force touch', () => { bar.inputMode = 'touch'; log(bar.getInputMode()); });\nbutton('Auto', () => { bar.inputMode = 'auto'; log(bar.getInputMode()); });",
  },
);
