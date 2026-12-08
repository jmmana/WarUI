import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
  when,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F08',
    title: 'Empty, loading and invalid data states',
    description:
      'Provides dedicated accessible states for empty, loading, partial and invalid data with customisable guidance and safe handling of bad inputs.',
    expectedBehavior:
      'Switching the state updates data-health, aria-busy and the visible guidance message.',
    controls: [
      choice('state', 'Data state', 'ready', [
        'ready',
        'empty',
        'loading',
        'partial',
        'invalid',
      ]),
    ],
    async render(target, { state }) {
      const doc = target.ownerDocument;
      const labels = state === 'empty' ? [] : ['US', 'EU', 'APAC'];
      const group = groupOf(doc, labels, [
        ['label', 'Regions'],
        ['empty-content', 'No regions available — add a region to begin.'],
        ['partial-content', 'Showing 2 of 5 regions (partial data).'],
        ['invalid-content', 'Invalid region configuration — review settings.'],
        ...when('loading', state === 'loading'),
        ...when('partial', state === 'partial'),
        ...when('invalid', state === 'invalid'),
      ]) as WarButtonGroup;
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      target.append(group, out);
      await group.updateComplete;
      out.textContent = `health: ${group.health}`;
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['US', 'EU', 'APAC'],
      [
        ['label', 'Regions'],
        ['partial', true],
        ['partial-content', 'Showing 2 of 5 regions (partial data).'],
      ],
    ),
);
