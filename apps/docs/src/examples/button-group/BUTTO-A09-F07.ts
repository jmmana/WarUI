import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F07',
    title: 'Error boundaries and recovery',
    description:
      'Contains errors thrown by custom formatters or feature loaders, keeps the last good view visible, emits war-button-group-error, and offers retry() recovery.',
    expectedBehavior:
      'Injecting a fault shows an accessible alert with a Retry button; clicking Retry clears the error state.',
    controls: [
      choice('fault', 'Fault type', 'none', ['none', 'formatter', 'feature']),
    ],
    async render(target, { fault }) {
      const doc = target.ownerDocument;
      const group = groupOf(doc, ['Orders', 'Invoices'], [
        ['label', 'Billing'],
      ]) as WarButtonGroup;
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      group.addEventListener('war-button-group-error', (event) => {
        const detail = (event as CustomEvent<{ source: string; message: string }>)
          .detail;
        out.textContent = `war-button-group-error: ${detail.source} — ${detail.message}`;
      });
      target.append(group, out);
      await group.updateComplete;
      if (fault === 'formatter') {
        group.buttonFormatter = () => {
          throw new Error('Custom formatter crashed');
        };
        await group.updateComplete;
        group.buttonFormatter = undefined;
      } else if (fault === 'feature') {
        group.registerFeature('sync', () =>
          Promise.reject(new Error('Network offline')),
        );
        await group.loadFeature('sync');
      } else {
        out.textContent = `health: ${group.health} · no errors`;
      }
    },
  },
  (frame) =>
    groupSource(frame, ['Orders', 'Invoices'], [['label', 'Billing']]),
);
