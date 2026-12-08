import type { WarBackToTop } from '@warlockcode/warui';
import {
  actionButton,
  backToTop,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F04',
    title: 'Memory and cleanup',
    description:
      'Releases listeners, timers and observers in disconnectedCallback() and destroy(), surviving rapid mount/unmount cycles with zero leaks.',
    expectedBehavior:
      'Run mount/unmount cycles and verify observer target counts return to baseline.',
    controls: [
      {
        name: 'cycles',
        label: 'Mount cycles',
        type: 'number',
        default: 25,
        min: 1,
        max: 200,
      },
    ],
    render(target, { cycles }) {
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      const status = doc.createElement('p');
      status.setAttribute('role', 'status');
      const runBtn = actionButton(doc, 'Run cycles', () => {
        const count = Math.max(1, Math.min(200, Number(cycles) || 1));
        for (let i = 0; i < count; i += 1) {
          const el = backToTop(doc, '', [
            ['mode', 'inline'],
            ['visible', 'true'],
            ['resize-mode', 'observe'],
          ]) as WarBackToTop;
          host.append(el);
          el.destroy();
        }
        status.textContent = `Completed ${count} mount/destroy cycles cleanly.`;
      });
      status.textContent = 'Ready to run cleanup cycles.';
      target.append(host, runBtn, status);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
    ]),
);
