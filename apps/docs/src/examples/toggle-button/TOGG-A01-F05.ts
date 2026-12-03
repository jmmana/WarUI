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
    featureId: 'TOGG-A01-F05',
    title: 'Imperative toggle(), press() and unpress()',
    description:
      'Drive the state from scripts without firing user-intent events.',
    expectedBehavior:
      'Each method updates aria-pressed; repeating press() or unpress() does nothing and war-change fires only on a real change.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const toggle = toggleButton(doc, 'Sidebar') as WarToggleButton;
      const readout = el(doc, 'output', 'pressed = false');
      toggle.addEventListener('war-change', () => {
        readout.textContent = `pressed = ${String(toggle.pressed)}`;
      });
      target.append(
        toggle,
        action(doc, 'Toggle()', () => toggle.toggle()),
        action(doc, 'Press()', () => toggle.press()),
        action(doc, 'Unpress()', () => toggle.unpress()),
        readout,
      );
    },
  },
  (frame) => toggleButtonSource(frame, 'Sidebar', []),
);
