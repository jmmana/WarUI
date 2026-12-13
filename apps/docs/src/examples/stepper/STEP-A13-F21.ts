import { WarStepper, warStepperCompareAdapters, warStepperConformanceScenarios, warStepperRunCoreScenario } from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A13-F21', 'Cross-Adapter Event Parity Inspector', 'Runs reference scenarios on two isolated instances and reports parity.', {
  setup: ({ s, log, button, doc }) => {
    const runner = (adapter: string) => ({
      adapter,
      run: async (scenario: (typeof warStepperConformanceScenarios)[number]) => {
        const el = doc.createElement('war-stepper') as WarStepper;
        doc.body.append(el);
        try { return await warStepperRunCoreScenario(el, scenario); } finally { el.remove(); }
      },
    });
    button('Compare all scenarios', async () => {
      for (const scenario of warStepperConformanceScenarios) {
        const rows = await warStepperCompareAdapters(scenario, [runner('reference'), runner('candidate')]);
        log(`${scenario.name}: ${rows.map((r) => `${r.adapter}=${r.status}`).join(', ')}`);
      }
    });
    void s;
  },
  code: "await warStepperCompareAdapters(scenario, [runner('reference'), runner('candidate')]);",
});
