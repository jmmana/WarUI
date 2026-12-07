import {
  getTextAreaSharedObserverStats,
  type WarTextArea,
} from '@warlockcode/warui';
import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A11-F04',
    title: 'Memory and cleanup',
    description:
      'Releases observers, timers, listeners, and caches on disconnect or `destroy()`, survives moving across containers, and restores focus when removed.',
    expectedBehavior:
      'Running mount/unmount cycles returns shared observers and per-instance timer counts to baseline.',
    controls: [choice('cycles', 'Mount/unmount cycles', '25', ['25', '100', '250'])],
    render(target, { cycles }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Lifecycle field'],
        ['value', 'Persistent across moves'],
      ]) as WarTextArea;

      const status = readout(doc, 'Click "Run cleanup loop" to test lifecycle cleanup.');
      const bar = actions(doc, [
        {
          label: 'Run cleanup loop',
          onClick: () => {
            const count = Number(cycles) || 25;
            const scratch = doc.createElement('div');
            doc.body.append(scratch);
            for (let i = 0; i < count; i += 1) {
              const temp = doc.createElement('war-text-area') as WarTextArea;
              temp.label = `Temp ${i}`;
              scratch.append(temp);
              temp.destroy();
              temp.remove();
            }
            scratch.remove();
            const shared = getTextAreaSharedObserverStats(doc);
            const own = el.getResourceStats();
            status.textContent = `cycles=${count} | activeInstances=${own.activeInstances} | observedResize=${shared.observedResizeTargets} | timers=${own.timers}`;
          },
        },
      ]);

      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Lifecycle field'],
      ['value', 'Persistent across moves'],
    ]),
);
