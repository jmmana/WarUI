import {
  accordionKeyboardScenarios,
  replayAccordionKeyScenario,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F12',
  title: 'Interaction suite: keyboard and focus scenarios',
  expected:
    'Replaying a scenario lists the keys pressed and the focused trigger after each step. A scenario passes when the focus matches at every step.',
  controls: [
    choice(
      'scenario',
      'scenario',
      accordionKeyboardScenarios[0]!.id,
      accordionKeyboardScenarios.map((entry) => entry.id),
    ),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.remove();
    button('Replay', () => {
      const scenario = accordionKeyboardScenarios.find(
        (entry) => entry.id === values.scenario,
      )!;
      const lines = [scenario.name];
      void replayAccordionKeyScenario(scenario, document.body, (step) => {
        lines.push(
          `${step.pass ? 'pass' : 'FAIL'} ${step.key} -> ${step.actual ?? 'none'} (expected ${step.focus})`,
        );
        log(lines.join('\n'));
      });
    });
  },
});
