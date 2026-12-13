import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F09',
  'Hybrid LTR/RTL page support',
  'itemDir auto lets each card take the direction of its own text inside one layout.',
  {
    attributes: [['item-dir', 'auto']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.querySelectorAll('article')[1].textContent = 'مرحبا بالعالم';
      s.layout();
      log(
        [...s.querySelectorAll('article')]
          .slice(0, 2)
          .map((a) => a.getAttribute('dir'))
          .join(', '),
      );
    },
    code: "await s.updateComplete;\ns.layout();\ns.querySelectorAll('article')[1].textContent = '\u0645\u0631\u062d\u0628\u0627 \u0628\u0627\u0644\u0639\u0627\u0644\u0645';\ns.layout();\nlog([...s.querySelectorAll('article')].slice(0, 2).map((a) => a.getAttribute('dir')).join(', '));",
  },
);
