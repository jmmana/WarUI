import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F12',
    title: 'Label fallback from text content',
    description:
      'With no label the slotted text is used as the accessible name; label wins when set.',
    expectedBehavior: 'Empty label uses the child text "Bold".',
    controls: [choice('label', 'Label', '', ['', 'Explicit label'])],
    render(target, { label: value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, 'Bold', [['label', String(value)]]);
      target.append(btn);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['label', '']]),
);
