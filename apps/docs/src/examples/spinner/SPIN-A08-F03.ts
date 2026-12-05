import {
  action,
  card,
  eventLog,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
  wait,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F03',
    title: 'React useSpinner() hook for async operations',
    description:
      'Provides a lightweight useSpinner() hook in @warlockcode/warui-react tracking isLoading, progress, error, and run(promiseOrFn) — starting automatically and clearing in finally on resolve or reject.',
    expectedBehavior:
      'isLoading becomes true for 1.5s and resets cleanly to false on both success and error without leaving dangling timers.',
    controls: [],
    api: [
      {
        kind: 'hook',
        name: 'useSpinner(), .run(), .setProgress(), .reset()',
        description:
          'React hook managing async loading state, progress, stale-run protection, and unmount cleanup.',
      },
    ],
    async render(target) {
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['spinning', 'false'],
        ['active', 'false'],
        ['label', 'Idle'],
        ['label-placement', 'end'],
      ]);
      const status = paragraph(doc, 'isLoading: false | error: none');
      const log = eventLog(doc);
      let runId = 0;

      const runSimulated = async (shouldFail: boolean): Promise<void> => {
        const id = ++runId;
        el.active = true;
        el.spinning = true;
        el.label = 'Saving settings...';
        status.textContent = 'isLoading: true | error: none';
        log.add(`run #${id} started`);
        try {
          await wait(1500);
          if (shouldFail) throw new Error('Simulated save failure');
          if (id === runId) {
            status.textContent = 'isLoading: false | error: none';
            log.add(`run #${id} fulfilled`);
          }
        } catch (err) {
          if (id === runId) {
            const msg = (err as Error).message;
            status.textContent = `isLoading: false | error: ${msg}`;
            log.add(`run #${id} rejected: ${msg}`);
          }
        } finally {
          if (id === runId) {
            el.spinning = false;
            el.active = false;
            el.label = 'Idle';
          }
        }
      };

      const controls = doc.createElement('div');
      controls.style.display = 'flex';
      controls.style.gap = 'var(--war-space-xs)';
      controls.append(
        action(doc, 'Run Succeeding Async Task', () => {
          void runSimulated(false);
        }),
        action(doc, 'Run Failing Async Task', () => {
          void runSimulated(true);
        }),
      );

      target.append(panel(doc, controls, card(doc, el), status, log.element));
      await el.updateComplete;
    },
  },
  (frame) =>
    frame === 'react'
      ? `const spinner = useSpinner();\nawait spinner.run(saveSettings(formData));\nreturn <WarSpinner spinning={spinner.isLoading} />;`
      : spinnerSource(frame, '', [['spinning', 'true'], ['label', 'Saving settings...']]),
);
