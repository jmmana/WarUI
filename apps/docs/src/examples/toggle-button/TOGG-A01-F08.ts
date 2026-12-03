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
    featureId: 'TOGG-A01-F08',
    title: 'Dirty and touched tracking',
    description: 'dirty turns true on a user toggle and touched on blur.',
    expectedBehavior:
      'Status shows dirty after toggling, touched after leaving the button; Mark Pristine and Reset clear dirty.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const toggle = toggleButton(doc, 'Auto-save') as WarToggleButton;
      const status = el(doc, 'output', '');
      const sync = () => {
        status.textContent = `dirty = ${String(toggle.dirty)}, touched = ${String(toggle.touched)}`;
      };
      toggle.addEventListener('war-change', () => queueMicrotask(sync));
      toggle.addEventListener('focusout', () => queueMicrotask(sync));
      sync();
      target.append(
        toggle,
        action(doc, 'Mark Touched', () => {
          toggle.markAsTouched();
          sync();
        }),
        action(doc, 'Mark Pristine', () => {
          toggle.markAsPristine();
          sync();
        }),
        action(doc, 'Reset', () => {
          toggle.reset();
          sync();
        }),
        status,
      );
    },
  },
  (frame) => toggleButtonSource(frame, 'Auto-save', []),
);
