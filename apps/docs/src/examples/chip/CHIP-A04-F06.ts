import {
  chipGroup,
  chipsOf,
  groupExample,
  groupWithChipsSource,
  readout,
} from '../../lib/chip-example.js';

const labels = ['Docs', 'Components', 'Themes', 'Wrappers'];

export default groupExample(
  {
    featureId: 'CHIP-A04-F06',
    title: 'Persistence of chips',
    description:
      'Setting persist-key saves selection and items to a configurable storage backend (default localStorage) and restores them once on mount, ignoring corrupted or foreign data.',
    expectedBehavior:
      'Select chips to write to the demo storage backend; click Clear stored data to reset persistence.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const backing = new Map<string, string>();
      const memoryStorage = {
        getItem: (k: string) => backing.get(k) ?? null,
        setItem: (k: string, v: string) => {
          backing.set(k, v);
          status.textContent = `Stored (${k}): ${v}`;
        },
        removeItem: (k: string) => {
          backing.delete(k);
          status.textContent = `Cleared storage key "${k}".`;
        },
      };
      const status = readout(doc, 'Storage empty — select a chip to persist.');
      const group = chipGroup(doc, '', [
        ['label', 'Saved filters'],
        ['selection-mode', 'multiple'],
        ['persist-key', 'war-chip-demo-filters'],
      ]) as HTMLElement & { storage?: typeof memoryStorage | null };
      group.storage = memoryStorage;
      group.append(...chipsOf(doc, labels, [['variant', 'filter']]));

      const reset = doc.createElement('button');
      reset.type = 'button';
      reset.textContent = 'Clear stored data';
      reset.style.marginBlockStart = 'var(--war-space-sm)';
      reset.addEventListener('click', () => {
        memoryStorage.removeItem('war-chip-demo-filters');
      });

      target.append(group, reset, status);
    },
  },
  (frame) =>
    groupWithChipsSource(
      frame,
      labels,
      [
        ['label', 'Saved filters'],
        ['selection-mode', 'multiple'],
        ['persist-key', 'war-chip-demo-filters'],
      ],
      [['variant', 'filter']],
    ),
);
