import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F13',
  'Gesture-driven interactive animations',
  'followPointer and dragElasticity set how a dragged card tracks the pointer.',
  {
    attributes: [
      ['reorderable', ''],
      ['drag-elasticity', '0.6'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`elasticity ${s.dragElasticity}, follows pointer ${s.followPointer}`);
      button('Rigid', () => {
        s.dragElasticity = 1;
        log('1');
      });
      button('Loose', () => {
        s.dragElasticity = 0.3;
        log('0.3');
      });
      button('No follow', () => {
        s.followPointer = false;
        log('drop only');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`elasticity ${s.dragElasticity}, follows pointer ${s.followPointer}`);\nbutton('Rigid', () => { s.dragElasticity = 1; log('1'); });\nbutton('Loose', () => { s.dragElasticity = 0.3; log('0.3'); });\nbutton('No follow', () => { s.followPointer = false; log('drop only'); });",
  },
);
