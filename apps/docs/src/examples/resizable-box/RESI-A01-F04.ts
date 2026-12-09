import {
  warResizableBoxExample,
  drag,
  press,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F04',
  'Step / grid snapping increments (`step`, `largeStep`)',
  'Snaps pointer and keyboard resize adjustments to discrete increments (`step`, such as `10`, `16`, or `24` pixels, or `largeStep` when holding `Shift`) so panels align cleanly to layout grids or spacin',
  {
    attributes: [
      ['step', '20'],
      ['large-step', '100'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Drag 33px (snaps to 20)', async () => {
        await drag(s, 'e', 33, 0);
        log('step 20: ' + size(s));
      });
      button('Arrow key', async () => {
        await press(s, 'e', 'ArrowRight');
        log('one step: ' + size(s));
      });
      button('Shift+Arrow', async () => {
        await press(s, 'e', 'ArrowRight', true);
        log('large step: ' + size(s));
      });
    },
    code: "button('Drag 33px (snaps to 20)', async () => { await drag(s, 'e', 33, 0); log('step 20: ' + size(s)); });\nbutton('Arrow key', async () => { await press(s, 'e', 'ArrowRight'); log('one step: ' + size(s)); });\nbutton('Shift+Arrow', async () => { await press(s, 'e', 'ArrowRight', true); log('large step: ' + size(s)); });",
  },
);
