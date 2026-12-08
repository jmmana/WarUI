import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

function slotted(doc: Document, slot: string, text: string): HTMLElement {
  const node = doc.createElement('span');
  node.slot = slot;
  node.textContent = text;
  return node;
}

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F09',
    title: 'Prefix and suffix content slots',
    description:
      'Light DOM children with slot="prefix" or slot="suffix" render before and after the label.',
    expectedBehavior: 'A dot sits before and an arrow after the label.',
    controls: [choice('label', 'Label', 'Mail', ['Mail', 'Inbox'])],
    render(target, { label: value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, '', [['label', String(value)]]);
      btn.append(
        slotted(doc, 'prefix', '\u25CF'),
        slotted(doc, 'suffix', '\u2192'),
      );
      target.append(btn);
    },
  },
  (frame) => toggleButtonSource(frame, '', [['label', 'Mail']]),
);
