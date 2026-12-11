import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import * as bundle from '../../../../../packages/components/src/components/button/button-bundle.js';
export default buttonExample(
  {
    featureId: 'BUTT-A11-F21',
    title: 'Benchmark regression gate',
    description:
      'Medians with outlier rejection are compared with a baseline; a regression above 10% fails.',
    expectedBehavior:
      'The verdict shows baseline and current medians, the change and whether the gate fails. A metric with no history is reported as new.',
    controls: [
      choice('metric', 'Metric', 'mount', [
        'mount',
        'update',
        'memory',
        'size',
        'INP',
      ]),
      {
        name: 'slowdown',
        label: 'Slowdown percent',
        type: 'number',
        default: 4,
      },
      check('noisy', 'Add an outlier sample', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const factor = 1 + Number(values.slowdown || 0) / 100;
      const baseline = [100, 101, 99, 100, 102];
      const current = baseline.map((v) => v * factor);
      if (values.noisy) current.push(900);
      const verdict = bundle.warButtonCompareBenchmark(
        String(values.metric),
        baseline,
        current,
      );
      output.textContent = `${verdict.metric}: baseline ${verdict.baseline?.toFixed(1)}, current ${verdict.current.toFixed(1)}, change ${(verdict.change * 100).toFixed(1)}% - ${verdict.regression ? 'FAIL' : 'pass'}`;
      target.append(output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    '\n// pnpm bench -- fails when a metric regresses more than 10% against the baseline median',
);
