import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F16',
  title: 'Repeat activation policy',
  description: 'pending-policy restart aborts the previous signal.',
  expectedBehavior: 'Clicking again while loading restarts the work.',
  attributes: [['pending-policy', 'restart']],
  setup(element, log) {
    let run = 0;
    Object.assign(element, {
      onActivate: ({ signal }: { signal: AbortSignal }) => {
        const id = ++run;
        log(`run ${id} started`);
        signal.addEventListener('abort', () => log(`run ${id} aborted`));
        return new Promise<void>((done) => setTimeout(done, 1500));
      },
    });
  },
});
