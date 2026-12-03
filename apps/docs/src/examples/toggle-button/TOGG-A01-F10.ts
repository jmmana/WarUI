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
    featureId: 'TOGG-A01-F10',
    title: 'Read-only versus disabled',
    description:
      'read-only blocks toggling but stays focusable; disabled also leaves the tab order.',
    expectedBehavior:
      'Attempts are counted but pressed never changes while locked.',
    controls: [
      check('readOnly', 'Read-only', true),
      check('disabled', 'Disabled'),
    ],
    render(target, values) {
      const { readOnly, disabled } = values as {
        readOnly: boolean;
        disabled: boolean;
      };
      const doc = target.ownerDocument;
      const toggle = toggleButton(doc, 'Enforce 2FA', [
        ['default-pressed', true],
      ]) as WarToggleButton;
      toggle.toggleAttribute('read-only', readOnly);
      toggle.toggleAttribute('disabled', disabled);
      const counter = el(doc, 'output', 'changes = 0');
      let changes = 0;
      toggle.addEventListener('war-change', () => {
        changes += 1;
        counter.textContent = `changes = ${changes}`;
      });
      target.append(toggle, counter);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Enforce 2FA', [
      ['default-pressed', true],
      ['read-only', true],
    ]),
);
