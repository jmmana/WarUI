import {
  chipGroup,
  groupExample,
  groupSource,
  logEvents,
} from '../../lib/chip-example.js';

export default groupExample(
  {
    featureId: 'CHIP-A04-F07',
    title: 'Recent and saved searches',
    description:
      'The recent property displays recent search entries as clickable input chips with pin and remove actions. Pinned items stay first, duplicates are merged, and max-recent caps the list.',
    expectedBehavior:
      'Pin, activate, or remove recent chips and click Add search to verify limit enforcement and deduplication.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Recent searches'],
        ['max-recent', '4'],
      ]) as HTMLElement & {
        recent?: Array<{ value: string; label: string; pinned: boolean }>;
      };
      group.recent = [
        { value: 'a11y', label: 'Accessibility', pinned: true },
        { value: 'rtl', label: 'RTL layout', pinned: false },
        { value: 'dark', label: 'Dark theme', pinned: false },
      ];
      let nextIndex = 1;
      const addBtn = doc.createElement('button');
      addBtn.type = 'button';
      addBtn.textContent = 'Add recent search';
      addBtn.style.marginBlockStart = 'var(--war-space-sm)';
      addBtn.addEventListener('click', () => {
        const label = `Query ${nextIndex++}`;
        group.recent = [
          ...(group.recent ?? []),
          { value: label.toLowerCase(), label, pinned: false },
        ];
      });

      target.append(group, addBtn);
      logEvents(target, group, ['war-recent-select', 'war-recent-change']);
    },
  },
  (frame) =>
    groupSource(frame, '', [
      ['label', 'Recent searches'],
      ['max-recent', '4'],
    ]),
);
