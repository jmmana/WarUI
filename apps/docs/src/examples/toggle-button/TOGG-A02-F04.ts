import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F04',
    title: 'Inline badge and counter pill',
    description:
      'badge adds a compact count inside the button; badge-variant picks default, accent or subtle.',
    expectedBehavior: 'The count pill restyles with the variant.',
    controls: [
      choice('badge-variant', 'Badge variant', 'default', [
        'default',
        'accent',
        'subtle',
      ]),
    ],
    render(target, { 'badge-variant': value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, '', [
        ['badge', '12'],
        ['label', 'Filters'],
        ['badge-variant', String(value)],
      ]);
      target.append(btn);
    },
  },
  (frame) =>
    toggleButtonSource(frame, '', [
      ['badge', '12'],
      ['label', 'Filters'],
      ['badge-variant', 'default'],
    ]),
);
