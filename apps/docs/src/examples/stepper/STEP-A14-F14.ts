import { warStepperBaselineIds, warStepperPixelDiff } from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A14-F14', 'Visual Regression Baselines', 'Compare synthetic baseline pixels against a live render and apply the documented threshold.', {
  setup: ({ log, button }) => {
    const baseline = new Uint8ClampedArray(4 * 400);
    const live = new Uint8ClampedArray(baseline);
    log(`baselines: ${warStepperBaselineIds.join(', ')}`);
    const report = () => { const d = warStepperPixelDiff(baseline, live); log(`${d.percent}% changed (${d.failing ? 'FAIL' : 'pass'})`); };
    button('Compare', report);
    button('Inject change', () => { for (let i = 0; i < 40; i += 4) live[i] = 200; report(); });
  },
  code: 'const d = warStepperPixelDiff(baseline, live, 0.01);',
});
