import {
  choice,
  liveSwitch,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F02',
    title: 'Custom on and off values',
    description:
      'Maps the states to chosen values; the form posts the mapped value.',
    expectedBehavior: 'The status line shows the mapped value of each state.',
    controls: [
      choice('pair', 'Values', 'yes-no', ['yes-no', 'numbers', 'objects']),
    ],
    render(target, values) {
      const pair = String(values.pair);
      liveSwitch(target, 'Subscribe', [], (el) => {
        if (pair === 'numbers') {
          el.onValue = 1;
          el.offValue = 0;
        } else if (pair === 'objects') {
          el.onValue = { plan: 'pro' };
          el.offValue = { plan: 'free' };
        } else {
          el.onValue = 'yes';
          el.offValue = 'no';
        }
      });
    },
  },
  (frame) =>
    switchSource(frame, 'Subscribe', [
      ['on-value', 'yes'],
      ['off-value', 'no'],
    ]),
);
