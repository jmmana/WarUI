import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F05',
  'Named tab-pill navigation bar (tabLabels / WarCarouselTabs)',
  'tabLabels turns the pagination into named tabs with arrow-key support. It is part of war-carousel; there is no separate tabs element.',
  {
    attributes: [['pagination', 'tabs']],
    setup: ({ s, log, button }) => {
      s.pagination = 'tabs';
      s.tabLabels = [
        'Dunes',
        'Harbour',
        'Forest',
        'Glacier',
        'Canyon',
        'Meadow',
      ];
      button('Select Forest', async () => {
        s.shadowRoot!.querySelectorAll<HTMLElement>('[role=tab]')[2]!.click();
        await s.updateComplete;
        log(`slide ${s.activeIndex + 1}`);
      });
    },
    code: "s.pagination = 'tabs';\ns.tabLabels = ['Dunes', 'Harbour', 'Forest', 'Glacier', 'Canyon', 'Meadow'];\nbutton('Select Forest', async () => { s.shadowRoot!.querySelectorAll<HTMLElement>('[role=tab]')[2]!.click(); await s.updateComplete; log(`slide ${s.activeIndex + 1}`); });",
  },
);
