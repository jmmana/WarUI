import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F17',
  title: 'Apache-2.0 licensing and dependency transparency',
  description: 'The licence and runtime dependencies are stated and tested.',
  expectedBehavior:
    'The data below is checked by a test against LICENSE, package.json and the real imports.',

  code: "import { toastGovernance } from '@warlockcode/warui';",
  run({ button, log }) {
    button('Show governance facts', async () => {
      const { toastGovernance } = await import('@warlockcode/warui');
      log(`licence: ${toastGovernance.license}`);
      log(
        `runtime dependencies: ${toastGovernance.runtimeDependencies.join(', ')}`,
      );
      log(
        `telemetry: ${toastGovernance.telemetry}; network: ${toastGovernance.network}`,
      );
    });
  },
});
