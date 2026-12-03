import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F04',
    title: 'Loading state for async values',
    description:
      'A spinner shows while the value is fetched; further clicks are ignored while busy.',
    expectedBehavior:
      'Click: the spinner shows for the chosen delay, then the value is copied. Extra clicks do nothing.',
    controls: [
      choice('delay', 'Fetch time (ms)', '1500', ['500', '1500', '4000']),
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy report', [['timeout', '5000']]);
      el.getValue = () =>
        new Promise<string>((resolve) =>
          setTimeout(() => resolve('Report 2026'), Number(state.delay)),
        );
    },
  },
  (frame) => copyButtonSource(frame, 'Copy report', [['timeout', '5000']]),
);
