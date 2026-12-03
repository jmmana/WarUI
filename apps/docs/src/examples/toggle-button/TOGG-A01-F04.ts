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
    featureId: 'TOGG-A01-F04',
    title: 'Change cancellation',
    description:
      'Call preventDefault() on war-change (or war-input) to keep the state unchanged.',
    expectedBehavior:
      'With Prevent Next Toggle on, activating the button logs Cancelled and aria-pressed does not change.',
    controls: [check('prevent', 'Prevent next toggle', true)],
    render(target, values) {
      const { prevent } = values as { prevent: boolean };
      const doc = target.ownerDocument;
      const toggle = toggleButton(
        doc,
        'Disable live telemetry',
      ) as WarToggleButton;
      toggle.setAttribute('default-pressed', '');
      const log = doc.createElement('ol');
      toggle.addEventListener('war-change', (event) => {
        if (prevent) event.preventDefault();
        log.append(
          el(doc, 'li', event.defaultPrevented ? 'Cancelled' : 'Committed'),
        );
      });
      target.append(toggle, log);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Disable live telemetry', [
      ['default-pressed', true],
    ]),
);
