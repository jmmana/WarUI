import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F15',
  title: 'Axe accessibility test suite',
  description: 'Run axe over every toast shape.',
  expectedBehavior:
    'runToastAxe mounts each scenario, runs axe and returns violations after the allowlist. Pass your axe instance.',

  code: "const results = await runToastAxe(axe, document.body, { allowlist: { 'color-contrast': 'reason' } });",
  run({ button, log, region }) {
    button('List scenarios', async () => {
      const { axeScenarios } = await import('@warlockcode/warui');
      for (const scenario of axeScenarios) log(scenario.name);
    });
    button('Run with a stub axe', async () => {
      const { runToastAxe } = await import('@warlockcode/warui');
      const host = region.ownerDocument.createElement('div');
      region.after(host);
      const results = await runToastAxe(
        { run: () => Promise.resolve({ violations: [] }) },
        host,
      );
      host.remove();
      log(
        results
          .map((r) => `${r.scenario}: ${r.violations.length} violations`)
          .join('\n'),
      );
    });
  },
});
