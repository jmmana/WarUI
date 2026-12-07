import type { WarTextArea } from '@warlockcode/warui';
import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A11-F10',
    title: 'Test hooks and stable selectors',
    description:
      'Exposes stable `data-testid` selectors across internal parts, a complete `getState()` snapshot, and a bounded `eventLog` that can be disabled via `testHooks=false`.',
    expectedBehavior:
      'Running actions updates `getState()` and appends structured entries to `eventLog`.',
    controls: [
      choice('action', 'Action', 'setValue', ['setValue', 'clear', 'disableHooks']),
    ],
    render(target, { action }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['data-testid', 'qa-note'],
        ['label', 'Testable note'],
        ['clearable', true],
        ['value', 'Initial value'],
      ]) as WarTextArea;

      const snapshot = readout(doc);
      const renderSnapshot = () => {
        const state = el.getState();
        const recent = el.eventLog.slice(-3).map((e) => e.name).join(', ');
        snapshot.textContent = `value="${state.value}" | chars=${state.charCount} | eventCount=${state.eventCount ?? 0} | recent=[${recent}]`;
      };

      const bar = actions(doc, [
        {
          label: 'Run action',
          onClick: () => {
            if (action === 'clear') el.clear();
            else if (action === 'disableHooks') el.testHooks = false;
            else el.setValue('Updated for E2E check');
            void el.updateComplete.then(renderSnapshot);
          },
        },
      ]);

      target.append(stack(doc, el, bar, snapshot));
      void el.updateComplete.then(renderSnapshot);
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['data-testid', 'qa-note'],
      ['label', 'Testable note'],
      ['clearable', true],
    ]),
);
