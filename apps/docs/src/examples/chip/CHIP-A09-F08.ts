import type { WarChip } from '@warlockcode/warui';
import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F08',
    title: 'Empty, loading and invalid data states',
    description:
      'Provides explicit empty, loading, partial and invalid states with customisable guidance text and never throws on malformed or negative inputs.',
    expectedBehavior:
      'Switching the state updates the rendered guidance, data-health attribute and accessible status.',
    controls: [
      choice('state', 'State', 'ready', [
        'ready',
        'empty',
        'loading',
        'partial',
        'invalid',
      ]),
    ],
    async render(target, { state }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [];
      if (state === 'ready') attrs.push(['label', 'Active'], ['count', '12']);
      else if (state === 'empty')
        attrs.push(['empty-content', 'No tags — add one']);
      else if (state === 'loading')
        attrs.push(['label', 'Syncing'], ['loading', true]);
      else if (state === 'partial')
        attrs.push(
          ['label', 'Metrics'],
          ['partial', true],
          ['partial-content', '3 of 5 loaded'],
        );
      else if (state === 'invalid')
        attrs.push(
          ['label', 'Count'],
          ['count', '-5'],
          ['invalid-content', 'Enter 0 or more'],
        );

      const el = chip(doc, '', attrs) as WarChip;
      const info = readout(doc, '');
      target.append(row(doc, el), info);
      await el.updateComplete;
      info.textContent = `health: ${el.health} · data-health: ${el.getAttribute('data-health') ?? ''}`;
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['empty-content', 'No tags — add one'],
      ['invalid-content', 'Enter 0 or more'],
    ]),
);
