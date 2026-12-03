import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F02',
    title: 'Countdown by duration',
    description:
      'Counts down from a duration after start() is called; the value is exact.',
    expectedBehavior:
      'The timer shows the full duration while idle and counts down once started.',
    controls: [
      choice('duration', 'Duration', '5m', ['10s', '1m', '5m', '1h']),
      check('autostart', 'Autostart', true),
    ],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        ['duration', String(values.duration)],
        ...(values.autostart ? [['autostart', true] as const] : []),
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Countdown by duration');
      target.replaceChildren(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '5m'],
      ['autostart', true],
    ]),
);
