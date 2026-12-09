import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F02',
  'Gaps follow the writing direction',
  'column-gap is applied between columns on the inline axis, so the first card sits at the start edge in both LTR and RTL.',
  {
    setup: async (demo) => {
      const { s, log, button, stage } = demo;
      await s.updateComplete;
      s.columnGap = '40';
      const report = (dir: string) => {
        stage.setAttribute('dir', dir);
        s.layout();
        const a = s.getItemGeometry(1)!;
        const b = s.getItemGeometry(2)!;
        log(`${dir}: card 1 x=${Math.round(a.x)}, card 2 x=${Math.round(b.x)}`);
      };
      button('LTR', () => report('ltr'));
      button('RTL', () => report('rtl'));
    },
    code: "s.columnGap = '40';\nstage.setAttribute('dir', 'rtl');\ns.layout();",
  },
);
