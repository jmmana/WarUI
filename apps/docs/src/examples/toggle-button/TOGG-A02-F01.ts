import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F01',
    title: 'Text label and icon-only layout',
    description:
      'Shows a visible text label from the label attribute or slot, or a compact icon-only layout when none is given.',
    expectedBehavior: 'Choosing an empty label leaves an icon-only toggle.',
    controls: [choice('label', 'Label', 'Bold', ['Bold', 'Italic', ''])],
    render(target, { label: value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, '', [['label', String(value)]]);
      target.append(btn);
    },
  },
  (frame) => toggleButtonSource(frame, '', [['label', 'Bold']]),
);
