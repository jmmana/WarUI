import {
  chipGroup,
  choice,
  groupExample,
  groupSource,
  logEvents,
} from '../../lib/chip-example.js';

const DATASETS: Record<
  string,
  Array<{ id: string; title: string; count?: number; tone?: string }>
> = {
  topics: [
    { id: 'ui', title: 'UI', count: 14, tone: 'primary' },
    { id: 'a11y', title: 'Accessibility', count: 8, tone: 'success' },
    { id: 'i18n', title: 'i18n', count: 5, tone: 'info' },
  ],
  empty: [],
  many: Array.from({ length: 12 }, (_, i) => ({
    id: `tag-${i + 1}`,
    title: `Tag ${i + 1}`,
  })),
};

export default groupExample(
  {
    featureId: 'CHIP-A04-F02',
    title: 'Data-driven chips',
    description:
      'Setting the items array renders one chip per record using item-label and item-value field mappings. Existing chips are reused across updates and invalid entries are safely skipped.',
    expectedBehavior:
      'Switching the dataset updates the rendered chips in place without duplicating DOM nodes.',
    controls: [choice('dataset', 'Dataset', 'topics', Object.keys(DATASETS))],
    render(target, { dataset }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Data-driven tags'],
        ['item-label', 'title'],
        ['item-value', 'id'],
        ['item-variant', 'input'],
      ]) as HTMLElement & { items?: unknown[] };
      group.items = DATASETS[String(dataset)] ?? DATASETS.topics;
      target.append(group);
      logEvents(target, group, ['war-items-change']);
    },
  },
  (frame) =>
    groupSource(frame, '', [
      ['label', 'Data-driven tags'],
      ['item-label', 'title'],
      ['item-value', 'id'],
      ['item-variant', 'input'],
    ]),
);
