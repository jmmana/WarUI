import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F13',
  'Item visibility and intersection events',
  'Fires events when an item enters or leaves the visible viewport, enabling analytics, lazy media loading, or side effects without external IntersectionObservers.',
  {
    attributes: [['observe-resize', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.style.maxBlockSize = '16rem';
      s.style.overflowY = 'auto';
      s.layout();
      s.addEventListener('war-item-visible', (e) =>
        log('visible ' + (e as CustomEvent).detail.key),
      );
      s.addEventListener('war-item-hidden', (e) =>
        log('hidden ' + (e as CustomEvent).detail.key),
      );
      button('Scroll down', () => {
        s.scrollTop = s.scrollHeight;
      });
      button('Scroll up', () => {
        s.scrollTop = 0;
      });
    },
    code: "await s.updateComplete;\ns.style.maxBlockSize = '16rem';\ns.style.overflowY = 'auto';\ns.layout();\ns.addEventListener('war-item-visible', (e) => log('visible ' + (e as CustomEvent).detail.key));\ns.addEventListener('war-item-hidden', (e) => log('hidden ' + (e as CustomEvent).detail.key));\nbutton('Scroll down', () => { s.scrollTop = s.scrollHeight; });\nbutton('Scroll up', () => { s.scrollTop = 0; });",
  },
);
