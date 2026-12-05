import {
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F04',
    title: 'Memory and cleanup',
    description:
      'Releases listeners, timers and observers on disconnect or destroy(), surviving repeated mount/unmount cycles with zero leaked resources.',
    expectedBehavior:
      'Run the mount/unmount cycle test: active resource count returns to 0 after unmount and the re-attached button keeps working.',
    controls: [
      { name: 'cycles', label: 'Mount cycles', type: 'number', default: 50, min: 1, max: 500 },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      const readout = doc.createElement('output');
      readout.setAttribute('role', 'status');
      readout.textContent = 'Ready to run mount/unmount cycles.';

      const runBtn = doc.createElement('button');
      runBtn.type = 'button';
      runBtn.textContent = `Run ${state.cycles} mount cycles`;
      runBtn.addEventListener('click', () => {
        const cycles = Math.max(1, Number(state.cycles) || 50);
        const el = doc.createElement('war-copy-button') as HTMLElement & {
          activeResources: number;
          destroy: () => void;
        };
        el.textContent = 'Copy after cycles';
        el.setAttribute('value', 'clean-lifecycle');
        for (let i = 0; i < cycles; i += 1) {
          host.append(el);
          el.remove();
        }
        const leakedAfterRemove = el.activeResources;
        host.append(el);
        readout.textContent = `Completed ${cycles} cycles. Active resources while detached: ${leakedAfterRemove}. Re-attached cleanly.`;
      });

      target.append(runBtn, doc.createElement('br'), host, readout);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy after cycles', [
      ['value', 'clean-lifecycle'],
    ]),
);
