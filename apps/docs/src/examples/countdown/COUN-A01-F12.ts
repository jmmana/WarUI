import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F12',
    title: 'Manual time control for demos',
    description:
      'The host drives time with a fake clock; real time is ignored.',
    expectedBehavior:
      'Moving the slider moves the countdown, including backwards.',
    controls: [
      {
        name: 'seconds',
        label: 'Seconds elapsed',
        type: 'number',
        default: 0,
        min: 0,
        max: 100,
      } as const,
    ],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        ['target', '1970-01-01T00:01:40Z'],
        ['now', String(Number(values.seconds) * 1000)],
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Manual time control for demos');
      target.replaceChildren(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['target', '1970-01-01T00:01:40Z'],
      ['now', '30000'],
    ]),
);
