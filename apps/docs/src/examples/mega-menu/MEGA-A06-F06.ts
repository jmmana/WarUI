import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F06',
  'Mega menu with tabs and sections',
  'Combines tabs of audiences or product lines above the bar and the usual panels below, so one component serves several brands or modes. The active tab changes the items.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('solutions');
      button('Open the tabbed panel', async () => {
        s.open('solutions');
        await s.updateComplete;
        log(
          `tabs: ${[...s.shadowRoot!.querySelectorAll('.tab')].map((t) => t.textContent).join(', ')}; sections: ${s.shadowRoot!.querySelectorAll('[role=tabpanel] section').length}`,
        );
      });
    },
    code: "s.open('solutions');\nbutton('Open the tabbed panel', async () => { s.open('solutions'); await s.updateComplete; log(`tabs: ${[...s.shadowRoot!.querySelectorAll('.tab')].map((t) => t.textContent).join(', ')}; sections: ${s.shadowRoot!.querySelectorAll('[role=tabpanel] section').length}`); });",
  },
);
