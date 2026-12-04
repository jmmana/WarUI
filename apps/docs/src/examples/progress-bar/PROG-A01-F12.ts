import {
  button,
  output,
  progressBarExample,
} from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F12',
  title: 'Programmatic control',
  expectedBehavior:
    'Set a value, increment, finish, fail, or reset through the methods. The result is shown after any transition.',
  attributes: [['value', '0']],
  controls: [],
  api: [
    {
      kind: 'Methods',
      name: 'setValue(), increment(), finish(), fail(), reset()',
      type: 'Promise<void>',
      description:
        'Update progress and settle after any active visual transition.',
    },
  ],
  setup(bar, target) {
    const result = output(target);
    const actions = [
      ['Set 40%', () => bar.setValue(40)],
      ['Increment 10', () => bar.increment(10)],
      ['Finish', () => bar.finish()],
      ['Fail', () => bar.fail()],
      ['Reset', () => bar.reset()],
    ] as const;
    for (const [label, run] of actions) {
      button(target, label, () => {
        void run().then(() => {
          result.value = `${label}: ${bar.currentValue ?? 'unknown'}`;
        });
      });
    }
  },
  code: 'await bar.setValue(40);\nawait bar.increment(10);\nawait bar.finish();\nawait bar.fail();\nawait bar.reset();',
});
