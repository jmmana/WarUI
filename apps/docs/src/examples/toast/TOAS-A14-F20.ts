import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F20',
  title: 'Interactive threat model and disclosure process',
  description:
    'Every threat names its mitigation, and each mitigation has a demo.',
  expectedBehavior:
    'Pick a threat to see the attack, its severity and the features that stop it. Reporting goes through private advisories.',
  controls: [
    choice('threat', 'Threat', 'T1', ['T1', 'T2', 'T3', 'T4', 'T5', 'T6']),
  ],
  code: "import { toastThreatModel } from '@warlockcode/warui';",
  run({ button, log, values }) {
    button('Show threat', async () => {
      const { toastThreatModel, toastGovernance } =
        await import('@warlockcode/warui');
      const threat =
        toastThreatModel.find((t) => t.id === String(values.threat)) ??
        toastThreatModel[0]!;
      log(`${threat.id} ${threat.title} [${threat.severity}]`);
      log(`attack: ${threat.attack}`);
      for (const m of threat.mitigations)
        log(`mitigated by ${m.featureId}: ${m.what}`);
      log(
        `report: ${toastGovernance.disclosure.channel}, acknowledged within ${toastGovernance.disclosure.acknowledgeWithinBusinessDays} business days`,
      );
    });
  },
});
