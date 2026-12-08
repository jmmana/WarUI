import type { WarTextArea } from '@warlockcode/warui';
import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A11-F08',
    title: 'Empty, loading and invalid data states',
    description:
      'Provides designed, announced states for empty, loading, partial, and invalid data (including `NaN`, `null`, or negative limits) with customizable messages and next steps.',
    expectedBehavior:
      'Switching the state control displays the corresponding accessible banner and updates ARIA state attributes without throwing.',
    controls: [
      choice('state', 'Data state', 'empty', [
        'empty',
        'loading',
        'partial',
        'invalid',
      ]),
    ],
    render(target, { state }) {
      const doc = target.ownerDocument;
      const s = String(state);
      const el = textArea(doc, '', [
        ['label', 'State-aware field'],
        ['empty-message', 'No notes yet. Type below to add one.'],
        ...(s === 'loading' ? [['loading', true] as const] : []),
        ...(s === 'partial'
          ? [
              ['partial', true] as const,
              ['value', 'Partial transcript received…'] as const,
            ]
          : []),
        ...(s === 'invalid'
          ? [
              ['invalid', true] as const,
              ['invalid-message', 'Received invalid payload (NaN); replace with text.'] as const,
            ]
          : []),
      ]) as WarTextArea;

      const info = readout(
        doc,
        `state=${s} | aria-busy=${String(s === 'loading')} | aria-invalid=${String(s === 'invalid')}`,
      );
      target.append(stack(doc, el, info));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'State-aware field'],
      ['empty-message', 'No notes yet. Type below to add one.'],
      ['loading', true],
    ]),
);
