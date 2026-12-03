import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F11',
    title: 'Badge and secondary text',
    description:
      'Shows small secondary text such as a shortcut hint beside the label without changing the accessible name.',
    expectedBehavior:
      'Edit the hint: it shows after the label and is cut with an ellipsis when long. Screen readers read it as a description.',
    controls: [textControl('hint', 'Hint', 'Ctrl+C')],
    render(target, state) {
      copyButton(target, 'Copy code', [
        ['value', 'WARUI-2026-LAUNCH'],
        ['hint', String(state.hint)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy code', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['hint', 'Ctrl+C'],
    ]),
);
