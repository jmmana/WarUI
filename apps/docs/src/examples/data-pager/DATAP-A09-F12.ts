import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { WAR_DATA_PAGER_REFERENCE_STATES } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F12',
    title: 'Visual regression and diagnostics',
    description:
      'Reference states form a gallery and diagnostics() lists timings.',
    expectedBehavior:
      'The gallery shows combinations and the panel lists timings.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
    ],
    render(target, values) {
      for (const [name, attributes] of Object.entries(
        WAR_DATA_PAGER_REFERENCE_STATES,
      )) {
        const title = target.ownerDocument.createElement('h4');
        title.textContent = name;
        target.append(title);
        const { pager } = dataPager(target, [
          ...Object.entries(attributes),
          ['theme', String(values.theme)],
        ]);
        const timing = target.ownerDocument.createElement('small');
        target.append(timing);
        void pager.updateComplete.then(() => {
          const d = pager.diagnostics();
          timing.textContent = ` ${d.renders} renders, ${d.parts} parts`;
        });
      }
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
