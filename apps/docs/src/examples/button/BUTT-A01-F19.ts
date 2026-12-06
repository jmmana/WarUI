import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A01-F19',
    title: 'Meaning beyond color for intents',
    description:
      'Pairs semantic intents with aria-hidden intent icons and explicit action verbs for WCAG 1.4.1 compliance.',
    expectedBehavior:
      'Built-in intents display their default decorative icon alongside the label so intent stays identifiable under color-vision deficiency.',
    controls: [
      check('intentIcon', 'Intent icon', true),
      choice('cvd', 'Color-vision simulation', 'none', [
        'none',
        'achromatopsia',
        'low-saturation',
      ]),
    ],
    render(target, { intentIcon, cvd }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.gap = 'var(--war-space-sm)';
      if (cvd === 'achromatopsia') row.style.filter = 'grayscale(1)';
      else if (cvd === 'low-saturation') row.style.filter = 'saturate(0.25)';

      for (const [intent, label] of [
        ['danger', 'Delete item'],
        ['warning', 'Review changes'],
        ['success', 'Approve request'],
      ] as const) {
        const attrs: [string, string | true][] = [['intent', intent]];
        if (intentIcon) attrs.push(['intent-icon', true]);
        row.append(button(doc, label, attrs));
      }
      target.append(row);
    },
  },
  (frame) =>
    buttonSource(frame, 'Delete item', [
      ['intent', 'danger'],
      ['intent-icon', true],
    ]),
);
