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
    featureId: 'TOGG-A01-F01',
    title: 'Binary pressed state',
    description:
      'Set, clear and toggle the pressed state from outside and from the button itself.',
    expectedBehavior: 'The button, aria-pressed and the readout always agree.',
    controls: [check('pressed', 'Pressed')],
    render(target, values) {
      const { pressed } = values as { pressed: boolean };
      const doc = target.ownerDocument;
      const toggle = toggleButton(doc, 'Pin sidebar') as WarToggleButton;
      if (pressed) toggle.setAttribute('pressed', '');
      const readout = el(doc, 'output', '');
      const sync = () => {
        readout.textContent = `pressed = ${String(toggle.isPressed())}`;
      };
      toggle.addEventListener('war-change', () => queueMicrotask(sync));
      sync();
      target.append(
        toggle,
        action(doc, 'Set Pressed', () => {
          toggle.setPressed(true);
          sync();
        }),
        action(doc, 'Set Unpressed', () => {
          toggle.setPressed(false);
          sync();
        }),
        action(doc, 'Toggle', () => {
          toggle.toggle();
          sync();
        }),
        readout,
      );
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Pin sidebar', [['default-pressed', true]]),
);
