import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F11',
  'Disabled state (`disabled="true"`) preventing interaction & handle tabbing',
  'Disables interactive resizing when `disabled="true"` (default `false`), preventing pointer drags and keyboard handle resizing while keeping slotted content readable and clearly indicating disabled sta',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Disable', async () => {
        s.disabled = true;
        await s.updateComplete;
        log(
          'handles hidden, aria-disabled=' +
            s
              .shadowRoot!.querySelector('[part=container]')!
              .getAttribute('aria-disabled'),
        );
      });
      button('Enable', () => {
        s.disabled = false;
      });
    },
    code: "button('Disable', async () => { s.disabled = true; await s.updateComplete; log('handles hidden, aria-disabled=' + s.shadowRoot!.querySelector('[part=container]')!.getAttribute('aria-disabled')); });\nbutton('Enable', () => { s.disabled = false; });",
  },
);
