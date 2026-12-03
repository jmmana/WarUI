import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F02',
    title: 'Icon and label button',
    description:
      'Shows the copy icon with text such as Copy link; the default text is translated and long text wraps.',
    expectedBehavior:
      'Edit the text: the button shows the icon and the text. Empty text falls back to the translated default.',
    controls: [textControl('text', 'Label', 'Copy link')],
    render(target, state) {
      copyButton(target, String(state.text), [
        ['value', 'https://warui.dev/docs'],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy link', [['value', 'https://warui.dev/docs']]),
);
