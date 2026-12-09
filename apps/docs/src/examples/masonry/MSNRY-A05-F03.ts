import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F03',
  'Focus management on layout changes',
  'When items are added, removed or reordered, focus is preserved on the same logical item or moved to a sensible neighbour so that keyboard users are not lost.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      (s.children[3] as HTMLElement).focus();
      button('Remove the focused card', async () => {
        const f = s.children[3] as HTMLElement;
        f.focus();
        s.removeItem('4');
        await s.updateComplete;
        log(
          'focus moved to: ' +
            (s.ownerDocument.activeElement?.textContent ?? 'none'),
        );
      });
    },
    code: "await s.updateComplete;\ns.layout();\n(s.children[3] as HTMLElement).focus();\nbutton('Remove the focused card', async () => { const f = (s.children[3] as HTMLElement); f.focus(); s.removeItem('4'); await s.updateComplete; log('focus moved to: ' + (s.ownerDocument.activeElement?.textContent ?? 'none')); });",
  },
);
