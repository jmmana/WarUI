import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F05',
  'Snap-to-threshold magnetic detent (`snapPoints`)',
  'Supports optional snap-point thresholds (`snapPoints`, such as width/height presets `[280, 480, 720]` with a snap tolerance) so dragging near a common column or layout size snaps cleanly into place.',
  {
    attributes: [
      ['snap-threshold', '12'],
      ['width', '250'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.snapPoints = [200, 300, 400];
      button('Drag to 295 (snaps to 300)', async () => {
        s.setSize(250, 200);
        await drag(s, 'e', 45, 0);
        log('near 300: ' + size(s));
      });
      button('Drag to 350 (free)', async () => {
        s.setSize(250, 200);
        await drag(s, 'e', 100, 0);
        log('far from points: ' + size(s));
      });
    },
    code: "s.snapPoints = [200, 300, 400];\nbutton('Drag to 295 (snaps to 300)', async () => { s.setSize(250, 200); await drag(s, 'e', 45, 0); log('near 300: ' + size(s)); });\nbutton('Drag to 350 (free)', async () => { s.setSize(250, 200); await drag(s, 'e', 100, 0); log('far from points: ' + size(s)); });",
  },
);
