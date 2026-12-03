import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F11',
    title: 'Tick accuracy and visibility handling',
    description:
      'Every tick is computed from the clock, so a sleeping or throttled tab never drifts.',
    expectedBehavior:
      'Switch to another tab and back: the value is correct immediately.',
    controls: [
      choice('interval', 'Tick interval (ms)', '1000', ['250', '1000', '5000']),
    ],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        ['duration', '10m'],
        ['autostart', true],
        ['interval', String(values.interval)],
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Tick accuracy and visibility handling');
      target.replaceChildren(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['interval', '1000'],
    ]),
);
