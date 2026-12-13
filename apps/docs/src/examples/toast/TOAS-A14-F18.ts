import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F18',
  title: 'Release integrity: SRI hashes and signed provenance',
  description: 'Verify the bytes you load.',
  expectedBehavior:
    'The verifier recomputes the hash of the text and compares it with an SRI string.',
  controls: [text('content', 'File content', 'console.log(1)')],
  code: "const ok = await verifyIntegrity(bytes, 'sha384-...');",
  run({ button, log, values }) {
    button('Hash and verify', async () => {
      const { integrityOf, verifyIntegrity, toastGovernance } =
        await import('@warlockcode/warui');
      const sri = await integrityOf(String(values.content));
      log(`sri: ${sri}`);
      log(`verifies: ${await verifyIntegrity(String(values.content), sri)}`);
      log(
        `tampered verifies: ${await verifyIntegrity(String(values.content) + '!', sri)}`,
      );
      log(toastGovernance.release.publishing);
    });
  },
});
