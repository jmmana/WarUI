import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F09',
  'RTL resize cursor & visual signifier alignment',
  'Ensures horizontal resize handles and cursor signifiers stay intuitive and accurate when `dir="rtl"` is active on `WarResizableBox` or an ancestor.',
  {
    attributes: [['handles', 'e w se sw']],
    setup: async (demo) => {
      const { s, log, button, stage } = demo;
      const where = () =>
        ['e', 'w', 'se', 'sw']
          .map(
            (h) =>
              `${h}: x${Math.round(s.shadowRoot!.querySelector(`.handle.${h}`)!.getBoundingClientRect().x - s.getBoundingClientRect().x)}`,
          )
          .join(' ');
      button('Compare in LTR', async () => {
        stage.setAttribute('dir', 'ltr');
        await s.updateComplete;
        log(where());
      });
      button('Compare in RTL', async () => {
        stage.setAttribute('dir', 'rtl');
        await s.updateComplete;
        log(where());
      });
    },
    code: "const where = () => ['e', 'w', 'se', 'sw'].map((h) => `${h}: x${Math.round(s.shadowRoot!.querySelector(`.handle.${h}`)!.getBoundingClientRect().x - s.getBoundingClientRect().x)}`).join(' ');\nbutton('Compare in LTR', async () => { stage.setAttribute('dir', 'ltr'); await s.updateComplete; log(where()); });\nbutton('Compare in RTL', async () => { stage.setAttribute('dir', 'rtl'); await s.updateComplete; log(where()); });",
  },
);
