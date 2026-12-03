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
    featureId: 'TOGG-A01-F12',
    title: 'Bounded toggle history',
    description:
      'With track-history the last 100 transitions are kept and can be cleared.',
    expectedBehavior:
      'The list grows with each toggle only while tracking is on; Clear History empties it.',
    controls: [check('trackHistory', 'Track history', true)],
    render(target, values) {
      const { trackHistory } = values as { trackHistory: boolean };
      const doc = target.ownerDocument;
      const toggle = toggleButton(doc, 'Debug') as WarToggleButton;
      toggle.toggleAttribute('track-history', trackHistory);
      const list = doc.createElement('ol');
      const render = () => {
        list.replaceChildren(
          ...toggle
            .getToggleHistory()
            .map((entry) =>
              el(
                doc,
                'li',
                `${String(entry.previousPressed)} -> ${String(entry.pressed)} (${entry.source})`,
              ),
            ),
        );
      };
      toggle.addEventListener('war-change', () => queueMicrotask(render));
      target.append(
        toggle,
        action(doc, 'Clear History', () => {
          toggle.clearToggleHistory();
          render();
        }),
        list,
      );
    },
  },
  (frame) => toggleButtonSource(frame, 'Debug', [['track-history', true]]),
);
