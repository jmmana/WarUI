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

type Group = HTMLElement & {
  label: string;
  name: string;
  options: readonly unknown[];
  defaultValue: readonly unknown[];
  persistKey: string;
  counts: boolean;
  reorderable: boolean;
  linkedTo: string;
  roving: boolean;
  actions: boolean;
  validateOn: string;
  validators: readonly ((
    value: readonly unknown[],
  ) => string | undefined | Promise<string | undefined>)[];
  selectedValues: readonly unknown[];
  dirty: boolean;
  touched: boolean;
  validate(): Promise<boolean>;
  focus(): void;
  resetState(): void;
};

const titles = [
  'Name and form submission',
  'Validation messages and timing',
  'Custom validators',
  'Change events with details',
  'Optional selection persistence',
  'Dirty and touched state',
  'Bulk actions slot',
  'Linked option groups',
  'Filter counts',
  'Reorder options',
  'Roving focus and typeahead',
  'Imperative API and interaction hooks',
];
const descriptions = [
  'Submit the selected values under a form name and reset to defaults.',
  'Choose when validation runs and inspect accessible feedback.',
  'Run a custom asynchronous rule and display its result.',
  'Inspect added and removed selections in the change detail.',
  'Keep choices in local storage under an optional host key.',
  'Change a selection and inspect dirty and touched state.',
  'Show contextual actions when the selection is non-empty.',
  'Use a source group to enable dependent options.',
  'Display accessible result counts beside choices.',
  'Reorder the priority list with Alt plus arrow keys or drag and drop.',
  'Navigate choices with arrow keys and typeahead.',
  'Call focus, validate and reset; interaction events stay local to the page.',
];

export function checkboxGroupIntegrationExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  if (
    index < 0 ||
    index >= titles.length ||
    featureId !== `CHECK-A04-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox group integration feature: ${featureId}`);
  return example(
    {
      featureId,
      title: titles[index]!,
      description: descriptions[index]!,
      expectedBehavior: descriptions[index]!,
      controls: [],
      api: [
        {
          kind: 'property',
          name: [
            'name',
            'validateOn',
            'validators',
            'change',
            'persistKey',
            'dirty, touched',
            'actions',
            'linkedTo',
            'counts',
            'reorderable',
            'roving',
            'validate(), focus(), resetState()',
          ][index]!,
          type: 'component API',
          description: descriptions[index]!,
        },
        {
          kind: 'event',
          name: 'war-checkbox-group-change',
          description: 'Reports selected values, additions and removals.',
        },
        {
          kind: 'event',
          name: 'war-checkbox-group-interaction',
          description:
            'Reports local focus and selection interactions without external tracking.',
        },
      ],
      render: (target) =>
        renderCheckboxGroupIntegrationExample(featureId, target),
    },
    (frame) => source(frame, '', [['aria-label', 'Filter preferences']]),
  );
}

export async function renderCheckboxGroupIntegrationExample(
  featureId: string,
  target: HTMLElement,
): Promise<void> {
  await import('@warlockcode/warui');
  const index = Number(featureId.slice(-2));
  const group = target.ownerDocument.createElement(
    'war-checkbox-group',
  ) as Group;
  group.id = 'integration-source';
  group.label = 'Filter preferences';
  group.name = 'topics';
  group.options = [
    { value: 'updates', label: 'Product updates', count: 5 },
    { value: 'security', label: 'Security alerts', count: 0 },
    { value: 'research', label: 'Research digest', count: 3 },
  ];
  group.defaultValue = ['updates'];
  group.persistKey = index === 4 ? 'war-checkbox-group-demo' : '';
  group.counts = index === 8;
  group.reorderable = index === 9;
  group.roving = index === 10;
  group.actions = index === 6;
  group.validateOn = index === 2 ? 'blur' : 'change';
  if (index === 3)
    group.validators = [
      async (value) =>
        value.length ? undefined : 'Choose at least one preference.',
    ];
  if (index === 7) {
    group.id = 'linked-target';
    group.linkedTo = 'linked-source';
    group.options = [
      { value: 'research', label: 'Research digest', dependsOn: 'updates' },
      { value: 'security', label: 'Security alerts', dependsOn: 'security' },
    ];
    const sourceGroup = target.ownerDocument.createElement(
      'war-checkbox-group',
    ) as Group;
    sourceGroup.id = 'linked-source';
    sourceGroup.label = 'Parent filters';
    sourceGroup.options = [
      { value: 'updates', label: 'Product updates' },
      { value: 'security', label: 'Security alerts' },
    ];
    sourceGroup.defaultValue = ['updates'];
    target.append(sourceGroup);
  }
  const output = target.ownerDocument.createElement('output');
  output.setAttribute('aria-live', 'polite');
  const update = (): void => {
    output.textContent = `Selected: ${JSON.stringify(group.selectedValues)} · Dirty: ${group.dirty} · Touched: ${group.touched}`;
  };
  group.addEventListener('war-checkbox-group-change', update);
  group.addEventListener('war-checkbox-group-interaction', update);
  update();
  target.append(group, output);
  if (index === 11) {
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Focus group';
    button.addEventListener('click', () => group.focus());
    target.append(button);
    const validateButton = target.ownerDocument.createElement('button');
    validateButton.type = 'button';
    validateButton.textContent = 'Validate selection';
    validateButton.addEventListener('click', () => void group.validate());
    target.append(validateButton);
  }
}
