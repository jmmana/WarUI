import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F02',
    title: 'Large data sets',
    description:
      'Windows or samples large button lists above max-points so rendering stays bounded while exposing an accessible summary of what is hidden.',
    expectedBehavior:
      'The group renders at most max-points buttons and reports the exact hidden count in an accessible summary.',
    controls: [
      {
        name: 'size',
        label: 'Dataset size',
        type: 'number',
        default: 24,
        min: 4,
        max: 200,
      },
      choice('method', 'Method', 'window', ['window', 'sample', 'cap', 'compact']),
    ],
    async render(target, { size, method }) {
      const doc = target.ownerDocument;
      const total = Math.max(4, Math.min(200, Number(size) || 24));
      const labels = Array.from({ length: total }, (_, i) => `Page ${i + 1}`);
      const group = groupOf(doc, labels, [
        ['label', 'Pages'],
        ['mode', 'single'],
        ['value', 'Page 1'],
        ['max-points', '6'],
        ['sampling', String(method)],
        ['fixed-locale', 'en-US'],
      ]) as WarButtonGroup;
      target.append(group);
      await group.updateComplete;
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['Page 1', 'Page 2', 'Page 3', 'Page 4', 'Page 5', 'Page 6'],
      [
        ['label', 'Pages'],
        ['mode', 'single'],
        ['value', 'Page 1'],
        ['max-points', '4'],
        ['sampling', 'window'],
      ],
    ),
);
