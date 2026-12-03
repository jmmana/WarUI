import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F11',
    title: 'Copy with a transform',
    description:
      'The transform function changes the text just before it is copied, for example to mask it. If it throws, nothing is copied and the error is reported.',
    expectedBehavior:
      'Only the last four digits are copied; the rest are replaced by asterisks.',
    controls: [],
    render(target) {
      const element = copyButton(target, 'Copy masked card', [
        ['value', '4111111111111111'],
      ]);
      element.transform = (text: string) =>
        text.slice(0, -4).replace(/\d/g, '*') + text.slice(-4);
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy masked card',
      [['value', '4111111111111111']],
      "el.transform = (text) => text.replace(/\\d(?=\\d{4})/g, '*');",
    ),
);
