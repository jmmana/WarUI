import {
  card,
  choice,
  liveSpinner,
  num,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F10',
    title: 'Estimated time remaining',
    description:
      'Estimates the time left from recent progress, smoothing out spikes, and prints it with `etaFormat`. Supply `etaEstimator` to replace the estimator. The text is not announced on every change.',
    expectedBehavior:
      'The estimate updates and stays stable as the transfer speed changes; it never goes below zero.',
    controls: [
      num('speed', 'Speed (% per second)', 5, 1, 50),
      choice('format', 'Format', 'about {time} left', [
        'about {time} left',
        '{seconds} s remaining',
        '{time}',
      ]),
    ],
    render(target, { speed, format }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Downloading'],
        ['determinate', true],
        ['show-value', true],
        ['size', 'lg'],
        ['eta-format', String(format)],
      ]);
      let value = 0;
      const timer = setInterval(() => {
        if (!target.isConnected) return clearInterval(timer);
        value = Math.min(100, value + Number(speed) / 2);
        spinner.setAttribute('value', String(Math.round(value * 10) / 10));
        if (value >= 100) clearInterval(timer);
      }, 500);
      target.append(card(doc, spinner));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Downloading'],
      ['determinate', true],
      ['value', '40'],
      ['eta-format', 'about {time} left'],
    ]),
);
