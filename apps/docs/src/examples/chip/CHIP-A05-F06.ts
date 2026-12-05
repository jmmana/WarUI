import {
  check,
  chipGroup,
  chipsOf,
  choice,
  groupExample,
  groupWithChipsSource,
  readout,
} from '../../lib/chip-example.js';

interface ItemChip extends HTMLElement {
  itemState: {
    name: string;
    value: string;
    position: number | undefined;
    size: number | undefined;
    role: string;
    selected: boolean;
    disabled: boolean;
    readonly: boolean;
  };
  updateComplete?: Promise<unknown>;
}

const labels = ['Design', 'Engineering', 'Research'];

export default groupExample(
  {
    featureId: 'CHIP-A05-F06',
    title: 'Item-level semantics',
    description:
      'Inside war-chip-group (role="list"), each chip receives role="listitem", aria-posinset, and aria-setsize, and exposes name, value, position, size, role, and state via itemState.',
    expectedBehavior:
      'Selecting an item to inspect or toggling chips updates the exposed itemState and ARIA position immediately.',
    controls: [
      choice('item', 'Inspect item', 'Design', [
        'Design',
        'Engineering',
        'Research',
        'Marketing',
      ]),
      check('includeMarketing', 'Include Marketing item', false),
    ],
    render(target, { item, includeMarketing }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Disciplines'],
        ['selection-mode', 'multiple'],
      ]) as HTMLElement & { updateComplete?: Promise<unknown> };
      const allLabels = includeMarketing ? [...labels, 'Marketing'] : labels;
      group.append(...chipsOf(doc, allLabels, [['variant', 'filter']]));
      if (includeMarketing && item === 'Marketing') {
        const extra = group.lastElementChild as ItemChip | null;
        extra?.setAttribute('selected', '');
      }
      const inspector = readout(doc, 'itemState: loading...');
      const refresh = (): void => {
        const match = [...group.children].find(
          (node) => node.getAttribute('label') === String(item),
        ) as ItemChip | undefined;
        if (!match) {
          inspector.textContent = `"${String(item)}" is not currently in the group (enable "Include Marketing item").`;
          return;
        }
        const state = match.itemState;
        inspector.textContent =
          `name="${state.name}", value="${state.value}", role="${state.role}", ` +
          `pos=${state.position ?? '-'}/${state.size ?? '-'}, selected=${state.selected}`;
      };
      group.addEventListener('war-selection-change', () => {
        void Promise.resolve().then(refresh);
      });
      target.append(group, inspector);
      void group.updateComplete?.then(() => {
        void Promise.resolve().then(refresh);
      });
    },
  },
  (frame) =>
    groupWithChipsSource(
      frame,
      labels,
      [
        ['label', 'Disciplines'],
        ['selection-mode', 'multiple'],
      ],
      [['variant', 'filter']],
    ),
);
