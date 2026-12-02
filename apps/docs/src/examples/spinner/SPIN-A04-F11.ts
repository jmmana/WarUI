import {
  action,
  card,
  check,
  liveSpinner,
  num,
  spinnerExample,
  spinnerSource,
  wait,
} from '../../lib/spinner-example.js';

const WIDGETS = ['Orders', 'Customers', 'Stock', 'Reports', 'Alerts'];

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F11',
    title: 'Task list aggregation',
    description:
      'Tracks several named tasks with `addTask()`, `completeTask()` and `failTask()`. The ring shows the combined progress and the summary names slow and failed tasks.',
    expectedBehavior:
      'Overall progress follows the tasks, slow tasks are named after the threshold, and failed tasks are listed.',
    controls: [
      num('duration', 'Longest task (s)', 6, 1, 30),
      check('failure', 'Last task fails', false),
    ],
    render(target, { duration, failure }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Loading dashboard'],
        ['active', 'false'],
        ['size', 'lg'],
        ['show-value', true],
        ['slow-after', '3000'],
        ['outcome-duration', '4000'],
      ]);
      const run = (): void => {
        WIDGETS.forEach((name, index) => {
          if (!spinner.addTask(name)) return;
          const length = ((index + 1) / WIDGETS.length) * Number(duration) * 1000;
          void wait(length).then(() => {
            if (failure && index === WIDGETS.length - 1) spinner.failTask(name, 'error');
            else spinner.completeTask(name);
          });
        });
      };
      target.append(card(doc, spinner, action(doc, 'Load dashboard', run)));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Loading dashboard'],
      ['slow-after', '3000'],
    ]),
);
