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
    featureId: 'TOGG-A01-F03',
    title: 'Typed war-input and war-change events',
    description:
      'Every toggle logs war-input and war-change with pressed, previousPressed, value and source.',
    expectedBehavior:
      'Pointer and keyboard activation log war-input then war-change; Programmatic Toggle logs only war-change with source programmatic.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const toggle = toggleButton(doc, 'Notifications') as WarToggleButton;
      const log = doc.createElement('ol');
      for (const name of ['war-input', 'war-change'])
        toggle.addEventListener(name, (event) => {
          const { pressed, previousPressed, value, source } = (
            event as CustomEvent
          ).detail;
          log.append(
            el(
              doc,
              'li',
              `${name} ${JSON.stringify({ pressed, previousPressed, value, source })}`,
            ),
          );
        });
      target.append(
        toggle,
        action(doc, 'Programmatic Toggle', () => toggle.toggle()),
        log,
      );
    },
  },
  (frame) => toggleButtonSource(frame, 'Notifications', []),
);
