import { warResizableBoxNetworkAudit } from '@warlockcode/warui';
import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F08',
  'Zero-telemetry supply-chain guarantee',
  'Counts fetch, XHR, WebSocket and beacon calls made while resizing.',
  {
    setup: async ({ s, log, button }) => {
      await s.updateComplete;
      button('Resize and audit network', async () => {
        const r = await warResizableBoxNetworkAudit(globalThis as never, () => {
          s.setSize(300, 180);
        });
        log(`outbound requests: ${r.requests}`);
      });
    },
    code: 'await warResizableBoxNetworkAudit(globalThis, () => s.setSize(300, 180));',
  },
);
