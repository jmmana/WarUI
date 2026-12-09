import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A09-F01',
  'Right-to-left mirroring',
  'Mirrors layout, icons, direction of progress and keyboard behaviour in right-to-left languages, so panel alignment, columns and arrow keys mirror. Direction comes from the page or a property.',
  {
    setup: async (demo) => {
      const { log, button, stage } = demo;
      button('Right to left', () => {
        stage.setAttribute('dir', 'rtl');
        log('dir=rtl');
      });
      button('Left to right', () => {
        stage.setAttribute('dir', 'ltr');
        log('dir=ltr');
      });
    },
    code: "button('Right to left', () => { stage.setAttribute('dir', 'rtl'); log('dir=rtl'); });\nbutton('Left to right', () => { stage.setAttribute('dir', 'ltr'); log('dir=ltr'); });",
  },
);
