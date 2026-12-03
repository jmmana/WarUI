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
    featureId: 'TOGG-A01-F06',
    title: 'Custom pressed and unpressed values',
    description: 'Map the two states to domain values such as grid and list.',
    expectedBehavior:
      'The value readout follows pressed-value while pressed and unpressed-value otherwise; empty and numeric strings are kept.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const toggle = toggleButton(doc, 'Layout', [
        ['pressed-value', 'grid'],
        ['unpressed-value', 'list'],
      ]) as WarToggleButton;
      const readout = el(doc, 'output', 'value = list');
      toggle.addEventListener('war-change', (event) => {
        readout.textContent = `value = ${(event as CustomEvent<{ value: string }>).detail.value}`;
      });
      target.append(toggle, readout);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Layout', [
      ['pressed-value', 'grid'],
      ['unpressed-value', 'list'],
    ]),
);
