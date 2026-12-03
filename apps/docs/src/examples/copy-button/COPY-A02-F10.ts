import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F10',
    title: 'Disabled and empty states',
    description:
      'The button disables itself when there is nothing to copy and can say why. It stays focusable.',
    expectedBehavior:
      'Toggle the field: with it empty the button is blocked and explains why.',
    controls: [],
    render(target) {
      const input = target.ownerDocument.createElement('input');
      input.id = 'copy-source';
      input.setAttribute('aria-label', 'Text to copy');
      input.placeholder = 'Type to enable the button';
      target.append(input, target.ownerDocument.createElement('br'));
      const el = copyButton(target, 'Copy text', [
        ['for', '#copy-source'],
        ['disable-when-empty', true],
        ['show-reason', true],
      ]);
      input.addEventListener('input', () => el.requestUpdate());
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy text', [
      ['for', '#copy-source'],
      ['disable-when-empty', true],
      ['show-reason', true],
    ]),
);
