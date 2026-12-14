import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A11-F07',
  'Test driver',
  'createAppBarDriver clicks navigation items, searches and picks a suggestion without touching shadow DOM.',
  {
    attributes: [
      ['show-search', true],
      ['overflow-behavior', 'scroll'],
    ],
    setup: ({ bar, log, button }) => {
      bar.items = [
        { id: 'home', label: 'Home', href: '#home' },
        { id: 'stats', label: 'Analytics', href: '#analytics' },
      ];
      bar.searchResults = [{ id: '1', label: 'Éclair' }];
      button('Run simulated suite', async () => {
        const { createAppBarDriver } = await import('@warlockcode/warui');
        const driver = createAppBarDriver(bar);
        const started = performance.now();
        const steps: [string, () => Promise<void>][] = [
          ['clickNavItem("Analytics")', () => driver.clickNavItem('Analytics')],
          ['search("ecl")', () => driver.search('ecl')],
          [
            'selectSearchResult("Éclair")',
            () => driver.selectSearchResult('Éclair'),
          ],
        ];
        for (const [name, run] of steps) {
          try {
            await run();
            log(`pass ${name}`);
          } catch (error) {
            log(`fail ${name}: ${(error as Error).message}`);
          }
        }
        log(`${Math.round(performance.now() - started)} ms`);
      });
    },
    code: "const bar = createAppBarDriver(element);\nawait bar.setContainerWidth(480);\nawait bar.clickNavItem('Analytics');",
  },
);
