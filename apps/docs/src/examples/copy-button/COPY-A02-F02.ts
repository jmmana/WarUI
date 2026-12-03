import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F02',
    title: 'Success message and tooltip',
    description:
      'A short message such as Copied appears next to the button; the text is translatable and configurable.',
    expectedBehavior:
      'Click: the tooltip shows your message under the button and goes away with the state.',
    controls: [
      choice('message', 'Message', 'Copied!', [
        'Copied!',
        'Copied to clipboard',
        'Copiado',
      ]),
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy command', [
        ['value', 'npm i @warlockcode/warui'],
        ['success-message', String(state.message)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy command', [
      ['value', 'npm i @warlockcode/warui'],
      ['success-message', 'Copied!'],
    ]),
);
