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
    featureId: 'TOGG-A01-F02',
    title: 'Controlled and uncontrolled modes',
    description:
      'Compare default-pressed (internal state) with pressed (the parent decides).',
    expectedBehavior:
      'Uncontrolled toggles itself; controlled changes only when the parent writes pressed, and Reject Change keeps it unchanged.',
    controls: [
      check('controlled', 'Controlled'),
      check('reject', 'Reject change'),
    ],
    render(target, values) {
      const { controlled, reject } = values as {
        controlled: boolean;
        reject: boolean;
      };
      const doc = target.ownerDocument;
      const toggle = toggleButton(doc, 'Show rulers') as WarToggleButton;
      if (controlled) toggle.pressed = false;
      else toggle.defaultPressed = true;
      toggle.addEventListener('war-change', (event) => {
        if (controlled && !reject)
          toggle.pressed = (
            event as CustomEvent<{ pressed: boolean }>
          ).detail.pressed;
      });
      target.append(toggle);
    },
  },
  (frame) => toggleButtonSource(frame, 'Show rulers', [['pressed', true]]),
);
