import {
  check,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F07',
    title: 'Disabled trigger support',
    description:
      'Wrap a disabled control so its reason can still be discovered with a pointer or keyboard.',
    expectedBehavior:
      'The Submit button stays disabled. Hover over its wrapper or tab to it to read the reason.',
    controls: [check('disabled', 'Disable Submit', true)],
    render(target, { disabled }) {
      const { button, tip } = demo(target);
      const submit = button('Submit');
      submit.disabled = disabled === true;
      tip(submit, {
        wrapDisabled: true,
        content: submit.disabled
          ? 'Choose a plan before submitting'
          : 'Submit the selected plan',
      });
    },
  },
  (frame) =>
    tooltipSource(frame, '<button disabled>Submit</button>', [
      ['wrap-disabled', true],
      ['content', 'Choose a plan before submitting'],
    ]),
);
