import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { runDataPagerMountCycles } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F04',
    title: 'Memory and cleanup',
    description: 'Removed pagers release listeners, timers and observers.',
    expectedBehavior: 'Nothing is left behind after many mounts.',
    controls: [
      {
        name: 'cycles',
        label: 'Cycles',
        type: 'number',
        default: 100,
        min: 1,
        max: 1000,
      },
    ],
    render(target, values) {
      dataPager(target, [['total', '95']]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      button(target, 'Run mount loop', () => {
        const box = target.ownerDocument.createElement('div');
        target.append(box);
        const r = runDataPagerMountCycles(box, Number(values.cycles));
        box.remove();
        note.textContent = `${r.cycles} cycles, ${r.leftoverNodes} nodes and ${r.leftoverObservers} observers left`;
      });
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
