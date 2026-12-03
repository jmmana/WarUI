import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';
import type { WarToggleButton } from '@warlockcode/warui';

function el(doc: Document, tag: string, text: string): HTMLElement {
  const node = doc.createElement(tag);
  node.textContent = text;
  return node;
}

function action(doc: Document, text: string, run: () => void): HTMLElement {
  const node = el(doc, 'button', text);
  node.setAttribute('type', 'button');
  node.addEventListener('click', run);
  return node;
}

export default toggleButtonExample(
  {
    featureId: 'TOGG-A01-F09',
    title: 'Name and form submission',
    description:
      'The toggle contributes name=value to FormData while pressed, or always with submit-when-unpressed.',
    expectedBehavior:
      'Submit shows the FormData entries; a disabled toggle contributes nothing.',
    controls: [
      check('submitWhenUnpressed', 'Submit when unpressed'),
      check('disabled', 'Disabled'),
    ],
    render(target, values) {
      const { submitWhenUnpressed, disabled } = values as {
        submitWhenUnpressed: boolean;
        disabled: boolean;
      };
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const toggle = toggleButton(doc, 'Compact rows', [
        ['name', 'compactRows'],
        ['pressed-value', 'yes'],
        ['unpressed-value', 'no'],
      ]);
      toggle.toggleAttribute('submit-when-unpressed', submitWhenUnpressed);
      toggle.toggleAttribute('disabled', disabled);
      const output = el(doc, 'output', '');
      const submit = el(doc, 'button', 'Submit Form');
      form.append(toggle, submit, output);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        output.textContent = JSON.stringify([...new FormData(form).entries()]);
      });
      target.append(form);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Compact rows', [
      ['name', 'compactRows'],
      ['pressed-value', 'yes'],
    ]),
);
