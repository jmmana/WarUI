import {
  AccordionPage,
  playwrightAccordionDriver,
  type WarAccordionPageLocate,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

const samples: Record<string, string> = {
  playwright:
    "new AccordionPage(playwrightAccordionDriver(page), 'faq').item('Returns').expand()",
  cypress:
    "new AccordionPage(cypressAccordionDriver(cy), 'faq').item('Returns').expand()",
  webdriver:
    "new AccordionPage(webdriverAccordionDriver(driver), 'faq').item('Returns').expand()",
};

export default accordionExample({
  id: 'ACCO-A12-F09',
  title: 'Page object for end-to-end frameworks',
  expected:
    'Replay prints a pass or fail per step. All three adapters produce identical step results.',
  controls: [
    choice('framework', 'framework', 'playwright', Object.keys(samples)),
    choice('by', 'locate by', 'prefix', ['prefix', 'role']),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.id = 'faq';
    accordion.setAttribute('aria-label', 'faq');
    accordion.items = ['Shipping', 'Returns', 'Warranty'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    const page = new AccordionPage(
      playwrightAccordionDriver({ evaluate: async (fn, arg) => fn(arg) }),
      'faq',
      values.by as WarAccordionPageLocate,
    );
    button('Replay', () => {
      void (async () => {
        const steps: string[] = [`// ${samples[String(values.framework)]}`];
        const step = async (label: string, run: () => Promise<boolean>) => {
          const ok = await run().catch(() => false);
          steps.push(`${ok ? 'pass' : 'fail'} ${label}`);
          log(steps.join('\n'));
        };
        await step('itemNames', async () => (await page.itemNames()).length === 3);
        await step('item(Returns).expand()', async () => {
          await page.item('Returns').expand();
          return page.item('Returns').isExpanded();
        });
        await step(
          'expandedItems',
          async () => (await page.expandedItems()).join() === 'Returns',
        );
        await step('item(Returns).collapse()', async () => {
          await page.item('Returns').collapse();
          return !(await page.item('Returns').isExpanded());
        });
      })();
    });
  },
});
