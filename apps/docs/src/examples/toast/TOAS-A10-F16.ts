import { choice, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F16',
  title: 'Micro-frontend shared toaster with version negotiation',
  description: 'One visible stack for independently deployed bundles.',
  expectedBehavior:
    'The first bundle registers as host. Others connect if compatible, otherwise they fall back to a local toaster. The namespace identifies who raised the toast.',
  controls: [
    text('host', 'Host version', '2.3.0'),
    text('mine', 'My version', '2.1.0'),
    choice('mode', 'compatibility', 'minor', ['strict', 'minor', 'any']),
  ],
  code: "registerHost({ version: '2.3.0' });\nconnectToHost({ version: '2.1.0', namespace: 'checkout' });",
  run({ button, log, values, toasterId }) {
    button('Negotiate', async () => {
      const { registerHost, unregisterHost, connectToHost } =
        await import('@warlockcode/warui');
      unregisterHost();
      registerHost({ version: String(values.host) }, toasterId);
      const connection = connectToHost({
        version: String(values.mine),
        namespace: 'checkout',
        compatibility: String(values.mode) as 'minor',
      });
      connection.show('From checkout', { duration: 3000 });
      log(
        connection.local
          ? 'no compatible host: using a local toaster'
          : `shared host ${connection.hostInfo?.version}`,
      );
    });
  },
});
