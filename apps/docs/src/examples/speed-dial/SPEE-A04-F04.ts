import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A04-F04',
  'Focus preservation when open, color, size, or direction updates while focused',
  'Focus stays on the same action while properties change.',
  {
    setup: async ({ d, log, button }) => {
      d.closeOnOutsideClick = false;
      button('Focus first action, then recolour in 1s', async () => {
        d.openDial();
        await d.updateComplete;
        d.focusFirstAction();
        setTimeout(async () => {
          // The demo may be torn down before the timer fires (docs tests, page navigation).
          if (!d.isConnected) return;
          d.color = 'tonal';
          await d.updateComplete;
          if (!d.isConnected) return;
          log(
            `focused after update: ${d.shadowRoot?.activeElement?.getAttribute('data-id')}`,
          );
        }, 1000);
      });
    },
    code: "d.closeOnOutsideClick = false;\nbutton('Focus first action, then recolour in 1s', async () => {\n  d.openDial();\n  await d.updateComplete;\n  d.focusFirstAction();\n  setTimeout(async () => {\n    if (!d.isConnected) return;\n    d.color = 'tonal';\n    await d.updateComplete;\n    if (!d.isConnected) return;\n    log(`focused after update: ${d.shadowRoot?.activeElement?.getAttribute('data-id')}`);\n  }, 1000);\n});",
  },
);
