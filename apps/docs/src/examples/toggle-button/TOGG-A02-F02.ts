import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F02',
    title: 'State-aware dynamic text',
    description:
      'pressed-label and unpressed-label swap the visible text when the pressed state changes.',
    expectedBehavior: 'Click to swap Follow and the pressed label.',
    controls: [
      choice('pressed-label', 'Pressed label', 'Following', [
        'Following',
        'Muted',
        'Hide grid',
      ]),
    ],
    render(target, { 'pressed-label': value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, '', [
        ['unpressed-label', 'Follow'],
        ['pressed-label', String(value)],
      ]);
      target.append(btn);
    },
  },
  (frame) =>
    toggleButtonSource(frame, '', [
      ['unpressed-label', 'Follow'],
      ['pressed-label', 'Following'],
    ]),
);
