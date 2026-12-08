import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F10',
  'Minimum 44px touch target & pointer spacing ergonomics on trigger & actions',
  'Even the small dial keeps a 44 pixel touch target.',
  {
    setup: async ({ d, log, button }) => {
      d.size = 'sm';
      d.openDial();
      d.closeOnOutsideClick = false;
      button('Measure the actions', async () => {
        await d.updateComplete;
        for (const node of d.shadowRoot!.querySelectorAll<HTMLElement>(
          '[data-action]',
        ))
          log(
            `${node.dataset.id}: ${Math.round(node.getBoundingClientRect().width)}x${Math.round(node.getBoundingClientRect().height)}`,
          );
      });
    },
    code: "d.size = 'sm';\nd.openDial();\nd.closeOnOutsideClick = false;\nbutton('Measure the actions', async () => { await d.updateComplete; for (const node of d.shadowRoot!.querySelectorAll<HTMLElement>('[data-action]')) log(`${node.dataset.id}: ${Math.round(node.getBoundingClientRect().width)}x${Math.round(node.getBoundingClientRect().height)}`); });",
  },
);
