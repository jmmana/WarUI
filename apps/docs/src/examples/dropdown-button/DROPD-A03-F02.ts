import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F02',
  'Auto flip and shift',
  'Near an edge the menu flips to the other side and shifts to stay visible.',
  {
    setup: async ({ d, log, button }) => {
      d.placement = 'top-start';
      button('Open (flips when there is no room above)', async () => {
        await d.show();
        await d.reposition();
        log(`placed at ${d.getState().placement}`);
      });
      button('Toggle flip', () => {
        d.flip = !d.flip;
        log(`flip: ${d.flip}`);
      });
    },
    code: "d.placement = 'top-start';\nbutton('Open (flips when there is no room above)', async () => { await d.show(); await d.reposition(); log(`placed at ${d.getState().placement}`); });\nbutton('Toggle flip', () => { d.flip = !d.flip; log(`flip: ${d.flip}`); });",
  },
);
