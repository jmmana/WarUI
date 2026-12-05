import {
  action,
  card,
  eventLog,
  liveSpinner,
  num,
  spinnerExample,
  spinnerSource,
  wait,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F07',
    title: 'Show delay',
    description:
      'Waits `delay` milliseconds before showing the spinner so fast operations never flash it or announce anything. Delay zero or negative values show immediately.',
    expectedBehavior:
      'Tasks shorter than the delay never show the spinner; longer tasks reveal it once the delay passes.',
    controls: [
      num('delay', 'Delay (ms)', 400, 0, 3000),
      num('taskLength', 'Task length (ms)', 150, 20, 4000),
    ],
    render(target, { delay, taskLength }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['active', 'false'],
        ['delay', String(delay)],
        ['label', 'Refreshing'],
      ]);
      const log = eventLog(doc);
      let runId = 0;
      spinner.addEventListener('war-show', () => log.add('war-show (spinner visible)'));
      spinner.addEventListener('war-hide', () => log.add('war-hide'));

      const run = (ms: number): void => {
        const id = ++runId;
        log.add(`Task #${id} started (${ms} ms)`);
        void spinner.show();
        void wait(ms).then(() => {
          if (id !== runId) return;
          log.add(`Task #${id} finished`);
          void spinner.hide();
        });
      };

      const wrapper = doc.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.flexDirection = 'column';
      wrapper.style.gap = 'var(--war-space-sm)';
      wrapper.append(
        card(
          doc,
          spinner,
          action(doc, `Run (${taskLength} ms)`, () => run(Number(taskLength))),
          action(doc, 'Run long (1200 ms)', () => run(1200)),
        ),
        log.element,
      );
      target.append(wrapper);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['delay', '400'],
      ['label', 'Refreshing'],
    ]),
);
