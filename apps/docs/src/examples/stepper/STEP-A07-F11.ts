import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F11',
  'Headless state hook (useWarStepper)',
  'createStepperState drives navigation, guards, completion and linear rules with no markup; the dots below are plain elements.',
  {
    setup: async ({ stage, doc, log, button }) => {
      const { createStepperState } = await import('@warlockcode/warui');
      let agreed = false;
      const state = createStepperState({
        steps: [{ id: 'one' }, { id: 'two' }, { id: 'three' }, { id: 'four' }],
        linear: true,
        guards: { two: () => agreed },
      });
      const bar = doc.createElement('output');
      stage.append(bar);
      const draw = () => {
        bar.textContent = ['one', 'two', 'three', 'four']
          .map(
            (id) =>
              `${state.getStepProps(id)['aria-selected'] ? '(o)' : state.completed.has(id) ? '(x)' : '( )'}`,
          )
          .join(' ');
        log(JSON.stringify({ index: state.index, errors: state.errors }));
      };
      state.subscribe(draw);
      draw();
      button('next()', () => state.next());
      button('Agree to terms', () => {
        agreed = true;
      });
      button('back()', () => state.back());
    },
    code: 'const state = createStepperState({ steps, linear: true, guards: { two: () => agreed } });\nstate.subscribe(render);\nawait state.next();',
  },
);
