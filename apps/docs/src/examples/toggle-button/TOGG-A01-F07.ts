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
    featureId: 'TOGG-A01-F07',
    title: 'Reset to the initial state',
    description:
      'Reset restores default-pressed, also when the enclosing form resets.',
    expectedBehavior:
      'After toggling off, Reset returns the button to pressed and clears dirty.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const toggle = toggleButton(doc, 'Compact rows', [
        ['default-pressed', true],
      ]);
      const reset = el(doc, 'button', 'Reset');
      reset.setAttribute('type', 'reset');
      form.append(toggle, reset);
      target.append(form);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Compact rows', [['default-pressed', true]]),
);
