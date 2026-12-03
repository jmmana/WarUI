import {
  actionButton,
  choice,
  liveSwitch,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F08',
    title: 'Required and validation state',
    description:
      'A terms switch that must be on, with a linked error and configurable timing.',
    expectedBehavior:
      'Submitting or changing it off shows the error text according to the chosen timing.',
    controls: [
      choice('when', 'Validate on', 'change', [
        'change',
        'blur',
        'submit',
        'manual',
      ]),
    ],
    render(target, values) {
      const el = liveSwitch(target, 'I accept the terms', [
        ['required', true],
        ['validate-on', String(values.when)],
      ]);
      actionButton(target, 'Validate', () => (el.validate as () => boolean)());
    },
  },
  (frame) =>
    switchSource(frame, 'I accept the terms', [
      ['required', true],
      ['validate-on', 'change'],
    ]),
);
