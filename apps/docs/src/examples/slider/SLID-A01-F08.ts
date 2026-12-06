import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A01-F08',
    title: 'Disabled and read-only',
    description:
      'Distinct disabled and read-only states with clear focus rules and optional explanation reasons.',
    expectedBehavior:
      'Disabled removes focusability; read-only stays focusable while blocking edits and displaying its reason.',
    controls: [
      choice('state', 'State', 'readonly', ['interactive', 'readonly', 'disabled']),
    ],
    render(target, { state }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Locked setting'],
        ['value', '65'],
        ['show-value', true],
        ['disabled-reason', 'Requires administrator permissions.'],
        ['readonly-reason', 'Managed by workspace policy.'],
      ];
      if (state === 'disabled') attrs.push(['disabled', true]);
      if (state === 'readonly') attrs.push(['readonly', true]);
      target.append(stack(doc, slider(doc, '', attrs)));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Locked setting'],
      ['value', '65'],
      ['readonly', true],
      ['readonly-reason', 'Managed by workspace policy.'],
      ['show-value', true],
    ]),
);
