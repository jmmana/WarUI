import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A04-F02',
  'Accordion and drill-down presentations',
  'Shows panels as an accordion or as slide-in levels with a back button on small screens, chosen by the host, with state kept when switching width. Levels have titles.',
  {
    attributes: [['collapse-below', '99999']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const m of ['accordion', 'drilldown', 'drawer'] as const)
        button(m, async () => {
          s.mobileMode = m;
          s.mobileOpen = false;
          await wait(60);
          s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click();
          await s.updateComplete;
          log(
            `${m}: menu open, ${s.shadowRoot!.querySelectorAll('.drawer .item').length} items`,
          );
        });
      button('Open Products inside', async () => {
        const items =
          s.shadowRoot!.querySelectorAll<HTMLElement>('.drawer .item');
        items[1]!.click();
        await s.updateComplete;
        log(`drill=${s.getState().drill || '-'} open=${s.value || '-'}`);
      });
    },
    code: "for (const m of ['accordion', 'drilldown', 'drawer'] as const) button(m, async () => { s.mobileMode = m; s.mobileOpen = false; await wait(60); s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click(); await s.updateComplete; log(`${m}: menu open, ${s.shadowRoot!.querySelectorAll('.drawer .item').length} items`); });\nbutton('Open Products inside', async () => { const items = s.shadowRoot!.querySelectorAll<HTMLElement>('.drawer .item'); items[1]!.click(); await s.updateComplete; log(`drill=${s.getState().drill || '-'} open=${s.value || '-'}`); });",
  },
);
