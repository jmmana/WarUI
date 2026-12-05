import { createSpinnerDriver } from '@warlockcode/warui';
import {
  action,
  card,
  eventLog,
  liveSpinner,
  panel,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F06',
    title: 'Ergonomic test driver (createSpinnerDriver)',
    description:
      'Provides `createSpinnerDriver()` to pierce Shadow DOM cleanly, inspect spinning/progress/label/slow-hint states, and trigger cancellation with descriptive failure diagnostics.',
    expectedBehavior:
      'Running the simulated suite verifies Shadow DOM state, progress text, label, and cancellation in milliseconds.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['determinate', true],
        ['value', '60'],
        ['show-value', true],
        ['cancelable', 'true'],
        ['label', 'Uploading package'],
      ]);
      const log = eventLog(doc);
      let cancelCount = 0;
      spinner.addEventListener('war-cancel', () => {
        cancelCount += 1;
      });

      const runSuite = (): void => {
        const driver = createSpinnerDriver(spinner);
        const checks: readonly [string, () => void][] = [
          ['isSpinning() === true', () => driver.assertSpinning(true)],
          ['getValue() === 60', () => driver.assertValue(60)],
          ['getValueText() contains "60%"', () => driver.assertValueText('60%')],
          ['getLabel() contains "Uploading"', () => driver.assertLabel('Uploading')],
          [
            'cancel() triggers war-cancel',
            () => {
              const before = cancelCount;
              driver.cancel();
              if (cancelCount <= before && before === 0) {
                throw new Error(`Expected cancel event. ${driver.describe()}`);
              }
            },
          ],
        ];
        for (const [name, fn] of checks) {
          try {
            fn();
            log.add(`PASS: ${name}`);
          } catch (error) {
            log.add(`FAIL: ${name} -> ${(error as Error).message}`);
          }
        }
      };

      target.append(
        panel(
          doc,
          card(doc, spinner),
          action(doc, 'Run Simulated Spinner Test Suite', runSuite),
          log.element,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '60'],
      ['cancelable', 'true'],
      ['label', 'Uploading package'],
    ]),
);
