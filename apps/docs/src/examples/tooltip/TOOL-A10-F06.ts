import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F06',
    title: 'Forms and state integration',
    description:
      'Form and state libraries drive the tooltip from the outside; external updates never fight with user input.',
    expectedBehavior:
      'Pick a library: the dirty flag appears after a user edit and clears after reset.',
    controls: [
      choice('library', 'Library', 'react-hook-form', [
        'react-hook-form',
        'formik',
        'angular-forms',
        'vee-validate',
      ]),
    ],
    render(target, { library }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const input = document.createElement('input');
      input.setAttribute('aria-label', 'Name');
      input.value = 'Ada';
      const state = { initial: input.value, dirty: false };
      const tooltip = tip(input, {
        content: `${String(library)}: pristine`,
        openDelay: 0,
      });
      input.addEventListener('input', () => {
        state.dirty = input.value !== state.initial;
        tooltip.content = `${String(library)}: ${state.dirty ? 'dirty' : 'pristine'}`;
        log.textContent = tooltip.content;
      });
      stage.append(
        button('Reset', () => {
          input.value = state.initial;
          input.dispatchEvent(new Event('input'));
        }),
      );
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  "register('name'); // the tooltip reads formState.isDirty",
);
