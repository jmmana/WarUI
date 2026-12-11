import { warButtonPrepareHydration } from '@warlockcode/warui/components/button/button-hydration.js';
import { buttonExample, choice } from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A12-F17',
    title: 'Pre-hydration activation policies',
    description:
      'A native fallback waits four seconds for simulated hydration. A small bootstrap controls early clicks; use native when your framework owns replay.',
    expectedBehavior:
      'Native clicks run immediately; replay clicks run once after hydration; block keeps focus and ignores early clicks. A failed hydration falls back to native after ten seconds.',
    controls: [
      choice('policy', 'Policy', 'native', ['native', 'replay', 'block']),
    ],
    render(target, values) {
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = 'Add to cart';
      const output = target.ownerDocument.createElement('output');
      output.setAttribute('aria-live', 'polite');
      let count = 0;
      const activate = () => {
        output.textContent = `Activations: ${++count}`;
      };
      const policy =
        values.policy === 'replay' || values.policy === 'block'
          ? values.policy
          : 'native';
      const controller = warButtonPrepareHydration(button, {
        policy,
        onReplay: activate,
      });
      button.addEventListener('click', activate);
      output.textContent = 'Not hydrated — wait four seconds';
      const upgraded = target.ownerDocument.createElement('war-button');
      upgraded.textContent = 'Hydrated WarButton for comparison';
      target.append(button, upgraded, output);
      setTimeout(() => {
        if (!button.isConnected) {
          controller.dispose();
          return;
        }
        controller.hydrate();
        output.textContent = `Hydrated. Activations: ${count}`;
      }, 4000);
    },
  },
  () => `const controller = warButtonPrepareHydration(nativeButton, { policy: 'replay', onReplay: activate });
// After the framework attaches handlers to the existing DOM:
controller.hydrate();
// On unmount: controller.dispose();`,
);
