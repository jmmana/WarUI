import type { Example } from './examples.js';
import { defineElementExample } from './element-example.js';

const { example, source } = defineElementExample({
  tag: 'war-checkbox-group',
  names: {
    html: 'war-checkbox-group',
    react: 'WarCheckboxGroup',
    angular: 'war-checkbox-group-angular',
    vue: 'WarCheckboxGroup',
    blazor: 'WarCheckboxGroup',
  },
});

type GroupElement = HTMLElement & {
  options: readonly unknown[];
  value?: readonly unknown[];
  defaultValue: readonly unknown[];
  required: boolean;
  min: number;
  max: number;
  showSelectAll: boolean;
  rangeSelect: boolean;
  filterable: boolean;
  query: string;
  controlled: boolean;
  showSummary: boolean;
  selectedValues: readonly unknown[];
  selectAll(): void;
  invert(): void;
  clear(): void;
  reset(): void;
  selectWhere(predicate: (option: unknown) => boolean): void;
  clearHiddenSelection(): void;
};

const base = [
  { value: 'email', label: 'Email updates', category: 'updates' },
  { value: 'security', label: 'Security alerts', category: 'security' },
  { value: 'research', label: 'Research digest', category: 'updates' },
];
const features = [
  [
    'Select all and mixed state',
    'Select every available option while skipping disabled options and showing indeterminate state.',
    [
      { ...base[0], selected: true },
      { value: 'locked', label: 'Managed option', disabled: true },
      ...base.slice(1),
    ],
  ],
  [
    'Minimum and maximum selection',
    'Enforce minimum and maximum selections with visible feedback.',
    base,
  ],
  [
    'Required localized status',
    'Expose required selection feedback in the current language.',
    base,
  ],
  [
    'Exclusive choices',
    'Selecting an exclusive option clears other selected options.',
    [...base, { value: 'all', label: 'All notifications', exclusive: true }],
  ],
  [
    'Invert and clear selection',
    'Invert only enabled options and clear the selection explicitly.',
    base,
  ],
  [
    'Range selection',
    'Select a contiguous range with Shift-click or keyboard interaction.',
    base,
  ],
  [
    'Select by rule',
    'Select all enabled options matching a caller supplied predicate.',
    base,
  ],
  [
    'Preserve filtered selection',
    'Keep selected hidden options and let the user remove them explicitly.',
    base,
  ],
  [
    'Reset to defaults',
    'Reset to valid enabled default values while ignoring unknown values.',
    base,
  ],
  [
    'Controlled selection',
    'Emit cancelable selection requests while the host owns the selected value.',
    base,
  ],
  [
    'Dependent options',
    'Enable dependent choices only when their prerequisite is selected.',
    [
      base[0],
      { value: 'details', label: 'Detailed report', dependsOn: 'email' },
      ...base.slice(1),
    ],
  ],
  [
    'Selection summary and chips',
    'Show a localized count and chips for selected options.',
    base,
  ],
] as const;

export function checkboxGroupSelectionExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHECK-A02-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox group feature: ${featureId}`);
  return example(
    {
      featureId,
      title: feature[0],
      description: feature[1],
      expectedBehavior: feature[1],
      controls: [],
      api: [
        {
          kind: 'property',
          name: 'min / max',
          type: 'number',
          description: 'Selection bounds.',
        },
        {
          kind: 'property',
          name: 'controlled',
          type: 'boolean',
          description: 'Keep value changes under host control.',
        },
        {
          kind: 'method',
          name: 'selectAll / invert / clear / reset',
          description: 'Apply common selection actions.',
        },
        {
          kind: 'event',
          name: 'war-checkbox-group-input',
          description: 'Cancelable selection request.',
        },
      ],
      render: (target) =>
        renderCheckboxGroupSelectionExample(featureId, target),
    },
    (frame) => source(frame, '', [['aria-label', 'Notification preferences']]),
  );
}

export async function renderCheckboxGroupSelectionExample(
  featureId: string,
  target: HTMLElement,
): Promise<void> {
  await import('@warlockcode/warui');
  const index = Number(featureId.slice(-2));
  const group = target.ownerDocument.createElement(
    'war-checkbox-group',
  ) as GroupElement;
  group.setAttribute('aria-label', 'Notification preferences');
  group.options = features[index - 1]?.[2] ?? base;
  group.showSelectAll = index === 1;
  group.min = index === 2 ? 1 : 0;
  group.max = index === 2 ? 2 : Number.POSITIVE_INFINITY;
  group.required = index === 3;
  group.rangeSelect = index === 6;
  group.filterable = index === 8;
  group.query = index === 8 ? 'Security' : '';
  group.showSummary = index === 8 || index === 12;
  group.controlled = index === 10;
  group.defaultValue = ['email'];
  if ([1, 8, 9, 12].includes(index))
    group.value = index === 8 ? ['research'] : ['email'];
  if (index === 5) group.selectAll();
  if (index === 7)
    group.selectWhere(
      (option) => (option as { category?: string }).category === 'updates',
    );
  if (index === 9) group.reset();
  const output = target.ownerDocument.createElement('output');
  output.setAttribute('aria-live', 'polite');
  const update = (): void => {
    output.textContent = `Selected: ${JSON.stringify(group.selectedValues)}`;
  };
  group.addEventListener('war-checkbox-group-change', update);
  group.addEventListener('war-checkbox-group-input', update);
  update();
  target.append(group, output);
  if (index === 5 || index === 7 || index === 9) {
    const action = target.ownerDocument.createElement('button');
    action.type = 'button';
    action.textContent =
      index === 5
        ? 'Invert selection'
        : index === 7
          ? 'Select updates'
          : 'Reset';
    action.addEventListener('click', () => {
      if (index === 5) group.invert();
      else if (index === 7)
        group.selectWhere(
          (option) => (option as { category?: string }).category === 'updates',
        );
      else group.reset();
      update();
    });
    target.append(action);
  }
  if (index === 10) {
    group.addEventListener('war-checkbox-group-input', ((
      event: CustomEvent<{ value: readonly unknown[] }>,
    ) => {
      group.value = event.detail.value;
      update();
    }) as EventListener);
  }
}
