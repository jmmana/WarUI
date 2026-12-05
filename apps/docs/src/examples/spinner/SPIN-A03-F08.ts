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
    featureId: 'SPIN-A03-F08',
    title: 'Minimum display time',
    description:
      'Keeps the spinner visible for at least `minDuration` milliseconds once shown so it never flashes on and off. An earlier hide request is queued until the minimum passes.',
    expectedBehavior:
      'Even when the task finishes early, `war-hide` waits until the minimum display time has elapsed.',
    controls: [
      num('minDuration', 'Min duration (ms)', 900, 0, 4000),
      num('taskLength', 'Task length (ms)', 120, 20, 4000),
    ],
    render(target, { minDuration, taskLength }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['active', 'false'],
        ['min-duration', String(minDuration)],
        ['label', 'Saving'],
      ]);
      const log = eventLog(doc);
      let runId = 0;
      spinner.addEventListener('war-show', () => log.add('war-show'));
      spinner.addEventListener('war-hide', () => log.add('war-hide'));

      const run = (): void => {
        const id = ++runId;
        const ms = Number(taskLength);
        log.add(`Task #${id} started (${ms} ms)`);
        void spinner.show();
        void wait(ms).then(() => {
          if (id !== runId) return;
          log.add(`Task #${id} finished -> hide requested`);
          void spinner.hide();
        });
      };

      const wrapper = doc.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.flexDirection = 'column';
      wrapper.style.gap = 'var(--war-space-sm)';
      wrapper.append(
        card(doc, spinner, action(doc, 'Run task', run)),
        log.element,
      );
      target.append(wrapper);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['min-duration', '900'],
      ['label', 'Saving'],
    ]),
);
