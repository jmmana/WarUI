import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F02',
  'Angular component and directives',
  'The Angular wrapper takes items through the items input or through projected children made by *warMasonryItem (keyed, like ngFor), works with default and OnPush change detection, and exposes runLayout(), appendItems(), removeItem(), moveItem() and the other element methods on the component instance. The buttons call the element methods the wrapper methods delegate to.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(summary(s));
      button('appendItems + runLayout', () => {
        s.appendItems([
          { id: `n${Date.now()}`, title: 'Angular add', height: 80 },
        ]);
        s.layout();
        log(summary(s));
      });
      button('Re-render items input', () => {
        s.items = [
          { id: 1, title: 'A' },
          { id: 2, title: 'B' },
        ];
        log('items input applied');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('appendItems + layout', () => { s.appendItems([{ id: 'n' + Date.now(), title: 'Angular add', height: 80 }]); s.layout(); log(summary(s)); });\nbutton('Re-render items input', () => { s.items = [{ id: 1, title: 'A' }, { id: 2, title: 'B' }]; log('items input applied'); });",
  },
);
