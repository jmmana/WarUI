import type { WarChip } from '@warlockcode/warui';
import {
  chip,
  chipExample,
  chipSource,
  choice,
  logEvents,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F07',
    title: 'Error boundaries and recovery',
    description:
      'Contains runtime errors from custom formatters, loaders or host adapters, emits war-chip-error, preserves the last good view and offers recovery via retry().',
    expectedBehavior:
      'Injecting a fault shows the error state and retry control without crashing; clicking Retry restores the chip.',
    controls: [
      choice('fault', 'Fault type', 'formatter', [
        'none',
        'formatter',
        'labelFormatter',
        'feature',
      ]),
    ],
    async render(target, { fault }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Orders'],
        ['count', '24'],
      ]) as WarChip;
      const retryBtn = doc.createElement('button');
      retryBtn.type = 'button';
      retryBtn.textContent = 'Fix & Retry';
      const status = readout(doc, '');
      const box = row(doc, el, retryBtn);
      target.append(box, status);
      logEvents(target, box, ['war-chip-error']);
      await el.updateComplete;

      if (fault === 'formatter') {
        el.formatter = () => {
          throw new Error('formatter failed');
        };
      } else if (fault === 'labelFormatter') {
        el.labelFormatter = () => {
          throw new Error('label renderer failed');
        };
      } else if (fault === 'feature') {
        el.registerFeature('zoom', () =>
          Promise.reject(new Error('module unavailable')),
        );
        await el.loadFeature('zoom');
      }
      await el.updateComplete;
      await Promise.resolve();
      await el.updateComplete;
      const sync = (): void => {
        status.textContent = `health: ${el.health} · errorState: ${el.errorState ? `${el.errorState.source} (${el.errorState.message})` : 'none'}`;
      };
      sync();
      retryBtn.addEventListener('click', () => {
        el.formatter = undefined;
        el.labelFormatter = undefined;
        el.retry();
        void el.updateComplete.then(sync);
      });
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Orders'],
      ['count', '24'],
    ]),
);
