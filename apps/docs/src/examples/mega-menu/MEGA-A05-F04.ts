import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F04',
  'Search within the menu',
  'Adds a search field on desktop that filters all links across panels and shows matches grouped by section, with keyboard selection and recent searches. It uses the same data.',
  {
    attributes: [['searchable', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-search', (e) =>
        log('war-search ' + JSON.stringify((e as CustomEvent<object>).detail)),
      );
      for (const q of ['data', 'stor', 'zzz', ''])
        button(q ? `Search "${q}"` : 'Clear', async () => {
          const found = s.setSearch(q);
          await s.updateComplete;
          log(
            `"${q}": ${found.map((l) => l.label).join(', ') || 'no matches'}`,
          );
        });
    },
    code: "s.addEventListener('war-search', (e) => log('war-search ' + JSON.stringify((e as CustomEvent<object>).detail)));\nfor (const q of ['data', 'stor', 'zzz', '']) button(q ? `Search \"${q}\"` : 'Clear', async () => { const found = s.setSearch(q); await s.updateComplete; log(`\"${q}\": ${found.map((l) => l.label).join(', ') || 'no matches'}`); });",
  },
);
