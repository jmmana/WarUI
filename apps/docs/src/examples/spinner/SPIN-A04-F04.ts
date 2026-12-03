import {
  card,
  choice,
  eventLog,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F04',
    title: 'Multi-stage progress',
    description:
      'Describes the work as named stages. The host moves `currentStage`; the label shows the stage and its position and `war-stagechange` is raised.',
    expectedBehavior:
      'The label and the position follow the stage; skipped stages are reported in the event.',
    controls: [
      choice('currentStage', 'Current stage', 'upload', ['upload', 'validate', 'save']),
    ],
    render(target, { currentStage }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Importing'],
        ['current-stage', String(currentStage)],
      ]);
      spinner.stages = [
        { name: 'upload', label: 'Uploading file' },
        { name: 'validate', label: 'Validating rows' },
        { name: 'save', label: 'Saving' },
      ];
      const log = eventLog(doc);
      spinner.addEventListener('war-stagechange', (event) => {
        const detail = (event as CustomEvent<{ stage: string; skipped: string[] }>).detail;
        log.add(`stage ${detail.stage}, skipped: ${detail.skipped.join(', ') || 'none'}`);
      });
      target.append(card(doc, spinner, log.element));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Importing'],
      ['current-stage', 'upload'],
    ]),
);
