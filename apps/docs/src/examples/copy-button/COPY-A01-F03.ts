import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F03',
    title: "Copy an input's value",
    description:
      'Copies the live value of a field. Password fields are blocked unless allow-password is set.',
    expectedBehavior:
      'Type a value and copy it. With type password the copy is refused with the reason blocked.',
    controls: [choice('type', 'Input type', 'text', ['text', 'password'])],
    render(target, { type }) {
      const input = target.ownerDocument.createElement('input');
      input.id = 'copy-a01-f03-input';
      input.type = String(type);
      input.value = 'my-api-key';
      input.setAttribute('aria-label', 'Value to copy');
      target.append(input, ' ');
      copyButton(target, 'Copy value', [['for', '#copy-a01-f03-input']]);
    },
  },
  (frame) =>
    '<input id="field" type="text" />\n' +
    copyButtonSource(frame, 'Copy value', [['for', '#field']]),
);
