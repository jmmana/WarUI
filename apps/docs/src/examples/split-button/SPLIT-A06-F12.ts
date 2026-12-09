import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F12',
  'Print media hiding (@media print hides interactive split buttons & open menus)',
  'In print the interactive control is hidden unless printMode is as-is.',
  {
    setup: ({ d, log, button }) => {
      button('Print this page', () => window.print());
      button('Keep when printing', () => {
        d.printMode = 'as-is';
        log('printMode: as-is');
      });
    },
    code: "button('Print this page', () => window.print());\nbutton('Keep when printing', () => { d.printMode = 'as-is'; log('printMode: as-is'); });",
  },
);
