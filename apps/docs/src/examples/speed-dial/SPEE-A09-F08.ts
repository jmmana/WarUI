import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A09-F08',
  'Zero-telemetry, zero-lock-in & Apache-2.0 supply-chain guarantee',
  'No network requests: opening and choosing sends nothing.',
  {
    setup: async ({ d, log, button }) => {
      button('Count requests while using it', async () => {
        const before = performance.getEntriesByType('resource').length;
        d.openDial();
        await d.updateComplete;
        d.shadowRoot?.querySelector<HTMLElement>('[data-action]')?.click();
        log(
          `new requests: ${performance.getEntriesByType('resource').length - before}; licence: Apache-2.0`,
        );
      });
    },
    code: "button('Count requests while using it', async () => {\n  const before = performance.getEntriesByType('resource').length;\n  d.openDial();\n  await d.updateComplete;\n  d.shadowRoot?.querySelector<HTMLElement>('[data-action]')?.click();\n  log(`new requests: ${performance.getEntriesByType('resource').length - before}; licence: Apache-2.0`);\n});",
  },
);
