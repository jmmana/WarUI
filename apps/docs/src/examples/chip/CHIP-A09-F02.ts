import type { WarChip } from '@warlockcode/warui';
import {
  check,
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F02',
    title: 'Large data sets',
    description:
      'Summarises huge counts above max-points using cap, compact, round or windowing strategies while keeping the exact value available to assistive technology, and windows large chip datasets cleanly.',
    expectedBehavior:
      'The chip stays smooth at a million points and clearly marks what is summarised or hidden.',
    controls: [
      {
        name: 'size',
        label: 'Data size',
        type: 'number',
        default: 1000000,
        min: 10,
        max: 10000000,
      },
      choice('sampling', 'Method', 'compact', [
        'cap',
        'compact',
        'round',
        'window',
      ]),
      check('windowing', 'Windowing'),
    ],
    async render(target, { size, sampling, windowing }) {
      const { windowChipItems } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const total = Math.max(0, Number(size) || 0);
      const el = chip(doc, '', [
        ['label', 'Dataset'],
        ['count', String(total)],
        ['count-max', String(Math.max(99, total))],
        ['max-points', '999'],
        ['sampling', String(sampling)],
        ...(windowing ? ([['windowing', true]] as [string, true][]) : []),
      ]) as WarChip;
      const slice = windowChipItems(
        Array.from({ length: Math.min(total, 5000) }, (_, i) => `Tag ${i + 1}`),
        { maxPoints: 5, method: sampling === 'compact' ? 'sample' : 'window' },
      );
      const summary = readout(doc, '');
      target.append(row(doc, el), summary);
      await el.updateComplete;
      summary.textContent = `summarised: ${String(el.getState().summarised)} · exact count: ${total} · dataset preview: ${slice.summaryText}`;
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Dataset'],
      ['count', '1000000'],
      ['max-points', '999'],
      ['sampling', 'compact'],
    ]),
);
