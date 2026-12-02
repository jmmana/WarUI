import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F01',
    title: 'Copy a fixed text',
    description:
      'Copies the string in the value property to the clipboard on click and reports success or failure.',
    expectedBehavior:
      'Clicking copies the text; the status line reports success, or the reason (empty, too-large, denied).',
    controls: [],
    render(target) {
      copyButton(target, 'Copy code', [['value', 'WARUI-2026-LAUNCH']]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy code', [['value', 'WARUI-2026-LAUNCH']]),
);
