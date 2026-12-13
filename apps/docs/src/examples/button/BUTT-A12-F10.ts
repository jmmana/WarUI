import { button, buttonExample, check } from '../../lib/button-example.js';
import type { WarButton } from '@warlockcode/warui';

export default buttonExample(
  {
    featureId: 'BUTT-A12-F10',
    title: 'Promise-driven reactive loading',
    description:
      'The shared custom-element contract tracks promises; generated adapters bind these same properties. This pane exercises the Web Component runtime.',
    expectedBehavior:
      'Save stays busy until its promise settles. Repeat clicks are ignored, rejection shows error feedback, and manual loading takes precedence.',
    controls: [
      check('autoLoading', 'Automatic loading', true),
      check('failure', 'Reject save', false),
      check('manual', 'Manual loading', false),
      {
        name: 'latency',
        label: 'Latency in milliseconds',
        type: 'number',
        default: 1500,
      },
    ],
    render(target, values) {
      const element = button(
        target.ownerDocument,
        'Save',
      ) as unknown as WarButton;
      element.autoLoading = Boolean(values.autoLoading);
      element.loading = Boolean(values.manual);
      element.spinnerMinDuration = 200;
      const output = target.ownerDocument.createElement('output');
      output.setAttribute('aria-live', 'polite');
      element.onActivate = ({ signal }) =>
        new Promise<void>((resolve, reject) => {
          const timer = setTimeout(
            () => {
              if (values.failure) reject(new Error('Simulated save failure'));
              else resolve();
            },
            Math.max(0, Math.min(5000, Number(values.latency) || 0)),
          );
          signal.addEventListener(
            'abort',
            () => {
              clearTimeout(timer);
              resolve();
            },
            { once: true },
          );
        });
      element.onSettled = (error) => {
        output.textContent = error ? 'Save failed; try again.' : 'Saved.';
      };
      target.append(element, output);
    },
  },
  () => `button.autoLoading = true;
button.spinnerMinDuration = 200;
button.onActivate = ({ signal }) => save({ signal });
button.onSettled = error => showResult(error);
// Bind loading directly for manual control; remove the element to abort.`,
);
