import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F05',
  'Web Component as the single source of truth',
  'React, Angular, Vue and Blazor wrappers only forward properties, events and method calls to the same war-masonry element; packing and measuring live in the element only (a test checks that every element property is forwarded and that wrappers contain no packing code). Three instances of the one element, standing for three hosts, pack the same content identically.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      const react = demo.make();
      const vue = demo.make();
      for (const other of [react, vue]) {
        other.columns = s.columns;
        await other.updateComplete;
      }
      button('Compare three hosts', () => {
        const rows = [s, react, vue].map((m) => {
          m.layout();
          return m.getColumnHeights().join('/');
        });
        log(rows);
        log(new Set(rows).size === 1 ? 'identical packing' : 'differs');
      });
    },
    code: "await s.updateComplete;\nconst react = demo.make(); const vue = demo.make();\nfor (const other of [react, vue]) { other.columns = s.columns; await other.updateComplete; }\nbutton('Compare three hosts', () => { const rows = [s, react, vue].map((m) => { m.layout(); return m.getColumnHeights().join('/'); }); log(rows); log(new Set(rows).size === 1 ? 'identical packing' : 'differs'); });",
  },
);
