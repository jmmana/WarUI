import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F01',
  'Frame-coalesced resize dragging',
  'Pointer moves are applied once per animation frame, so a long drag emits far fewer war-resize events than pointer moves.',
  {
    setup: ({ s, log }) => {
      let events = 0;
      s.addEventListener('war-resize', () => {
        events += 1;
      });
      s.addEventListener('war-resize-end', (event) => {
        const { width, height } = (
          event as CustomEvent<{ width: number; height: number }>
        ).detail;
        log(`war-resize events: ${events}, final ${width} x ${height}`);
        events = 0;
      });
    },
    code: "box.addEventListener('war-resize', () => (events += 1));\nbox.addEventListener('war-resize-end', () => log(events));",
  },
);
