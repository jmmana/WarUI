import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F01',
  'Dynamic and lazy-loaded panels',
  'Loads panel content from a function or server when first opened and caches it, with a loading state and invalidation, so large catalogues do not slow the page. Prefetching on hover is optional.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.items = [
        {
          id: 'remote',
          label: 'Remote panel',
          load: () =>
            wait(600).then(() => ({
              sections: [
                {
                  heading: 'From the server',
                  links: [{ label: 'Fetched link', href: '/x' }],
                },
              ],
            })),
        },
      ];
      let calls = 0;
      s.items = [
        {
          id: 'remote',
          label: 'Remote panel',
          load: () => {
            calls++;
            return wait(600).then(() => ({
              sections: [
                {
                  heading: 'From the server',
                  links: [{ label: 'Fetched link', href: '/x' }],
                },
              ],
            }));
          },
        },
      ];
      button('Open (first time loads)', async () => {
        s.open('remote');
        await wait(800);
        log(`loaded, load() calls: ${calls}`);
      });
      button('Close and open again', async () => {
        s.closePanel();
        s.open('remote');
        await wait(100);
        log(`reopened, load() calls: ${calls} (cached)`);
      });
    },
    code: "s.items = [{ id: 'remote', label: 'Remote panel', load: () => wait(600).then(() => ({ sections: [{ heading: 'From the server', links: [{ label: 'Fetched link', href: '/x' }] }] })) }];\nlet calls = 0;\ns.items = [{ id: 'remote', label: 'Remote panel', load: () => { calls++; return wait(600).then(() => ({ sections: [{ heading: 'From the server', links: [{ label: 'Fetched link', href: '/x' }] }] })); } }];\nbutton('Open (first time loads)', async () => { s.open('remote'); await wait(800); log(`loaded, load() calls: ${calls}`); });\nbutton('Close and open again', async () => { s.closePanel(); s.open('remote'); await wait(100); log(`reopened, load() calls: ${calls} (cached)`); });",
  },
);
