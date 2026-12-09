import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F13',
  'Drag to reorder tabs',
  'Drag a tab over another one: a marker shows where it lands; the API does the same.',
  {
    setup: ({ s, log, button }) => {
      button('Move styles.css first', () => s.movePane('styles', 0));
      button('Toggle reorderable', () => {
        s.reorderable = !s.reorderable;
        log(`reorderable: ${s.reorderable}`);
      });
    },
    code: "button('Move styles.css first', () => s.movePane('styles', 0));\nbutton('Toggle reorderable', () => {\n  s.reorderable = !s.reorderable;\n  log(`reorderable: ${s.reorderable}`);\n});",
  },
);
