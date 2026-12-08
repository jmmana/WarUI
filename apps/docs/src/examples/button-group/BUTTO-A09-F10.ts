import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  check,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F10',
    title: 'Test hooks and stable selectors',
    description:
      'Exposes stable data-testid attributes on shadow parts, a complete getState() snapshot, and a bounded eventLog — all removable in production via WarButtonGroup.testHooks = false.',
    expectedBehavior:
      'Clicking buttons updates the state snapshot and eventLog; disabling testHooks strips data-testid and pauses event logging.',
    controls: [check('hooks', 'Enable test hooks', true)],
    async render(target, { hooks }) {
      const { WarButtonGroup: GroupCtor } = await import('@warlockcode/warui');
      GroupCtor.testHooks = Boolean(hooks);
      const doc = target.ownerDocument;
      const group = groupOf(
        doc,
        ['Bold', 'Italic', 'Underline'],
        [
          ['label', 'Text style'],
          ['mode', 'multiple'],
          ['values', 'Bold'],
        ],
      ) as WarButtonGroup;
      const pre = doc.createElement('pre');
      pre.style.marginBlockStart = '0.5rem';
      pre.style.fontSize = '0.85em';
      const refresh = (): void => {
        const s = group.getState();
        pre.textContent = JSON.stringify(
          {
            health: s.health,
            selectedValues: s.selectedValues,
            eventCount: group.eventLog.length,
            lastEvent: group.eventLog.at(-1)?.type ?? null,
          },
          null,
          2,
        );
      };
      group.addEventListener('war-change', refresh);
      target.append(group, pre);
      await group.updateComplete;
      refresh();
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['Bold', 'Italic', 'Underline'],
      [
        ['label', 'Text style'],
        ['mode', 'multiple'],
        ['values', 'Bold'],
      ],
    ),
);
