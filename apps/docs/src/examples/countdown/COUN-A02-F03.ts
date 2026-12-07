import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F03',
    title: 'Largest-unit rollup',
    description:
      'The first unit in units absorbs everything above it, so removing d shows days as hours; totals stay exact.',
    expectedBehavior: 'With h,m,s two days show as 48 hours.',
    controls: [choice('units', 'Units', 'h,m,s', ['d,h,m,s', 'h,m,s', 'm,s'])],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '2d'],
          ['units', String(v.units)],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '2d'],
      ['units', 'h,m,s'],
    ]),
);
