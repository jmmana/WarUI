import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F09',
  'Memory footprint and cleanup',
  'Removing the element disconnects its observers; reattaching it restores the layout without duplicate listeners.',
  {
    attributes: [['observe-resize', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const parent = s.parentElement!;
      let layouts = 0;
      s.addEventListener('war-layout', () => (layouts += 1));
      button('Detach', () => {
        s.remove();
        log('detached');
      });
      button('Reattach and resize', () => {
        parent.append(s);
        layouts = 0;
        (s.children[0] as HTMLElement).style.minBlockSize = '200px';
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            log(`layouts after reattach: ${layouts}`),
          ),
        );
      });
    },
    code: 's.remove();\nparent.append(s); // observers are recreated once',
  },
);
