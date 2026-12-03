import {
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
    featureId: 'TOGG-A01-F11',
    title: 'Form submit safety',
    description:
      'The inner button is always type=button, so toggling never submits the form.',
    expectedBehavior:
      'The submit counter stays at 0 when toggling with click, Space or Enter.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const counter = el(doc, 'output', 'submits = 0');
      let submits = 0;
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        submits += 1;
        counter.textContent = `submits = ${submits}`;
      });
      const submit = el(doc, 'button', 'Save');
      form.append(toggleButton(doc, 'Preview mode'), submit, counter);
      target.append(form);
    },
  },
  (frame) => toggleButtonSource(frame, 'Preview mode', []),
);
