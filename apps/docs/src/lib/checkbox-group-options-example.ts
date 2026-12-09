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

type Option = Record<string, unknown>;
type GroupElement = HTMLElement & {
  label: string;
  name: string;
  options: readonly unknown[];
  fields: Record<string, string>;
  filterable: boolean;
  query: string;
  selectedValues: readonly unknown[];
  setOptionsLoader(loader: () => Promise<readonly unknown[]>): void;
  loadOptions(): Promise<void>;
  renderOption?: (option: unknown) => unknown;
};

const sample = (feature: number): Option[] => {
  const base: Option[] = [
    {
      value: 'email',
      label: 'Email updates',
      description: 'Product and account news',
    },
    {
      value: 'security',
      label: 'Security alerts',
      description: 'Sign-in and account changes',
    },
    {
      value: 'research',
      label: 'Research digest',
      description: 'Monthly research summary',
    },
  ];
  switch (feature) {
    case 4:
      return base;
    case 5:
      return [
        { value: 'mail', label: 'Email', icon: '✉', image: '/icons/mail.svg' },
        { value: 'security', label: 'Security', icon: '✓' },
      ];
    case 6:
      return [
        { value: 'product', label: 'Product', group: 'Product updates' },
        { value: 'release', label: 'Release notes', group: 'Product updates' },
        { value: 'account', label: 'Account', group: 'Account updates' },
      ];
    case 7:
      return [
        {
          value: 'workspace',
          label: 'Workspace',
          children: [
            { value: 'design', label: 'Design team' },
            { value: 'engineering', label: 'Engineering team' },
          ],
        },
        { value: 'billing', label: 'Billing' },
      ];
    case 11:
      return [
        { value: 'public', label: 'Public', disabled: false },
        { value: 'private', label: 'Private', disabled: true },
        { value: 'hidden', label: 'Hidden option', hidden: true },
      ];
    case 12:
      return [
        {
          value: 10,
          label: 'Starter',
          metadata: { seats: 3, tier: 'basic' },
          tags: ['Popular', 'Small team'],
        },
        {
          value: 20,
          label: 'Business',
          metadata: { seats: 25, tier: 'advanced' },
          tags: ['Flexible'],
        },
      ];
    default:
      return base;
  }
};

const features = [
  [
    'Declarative options',
    'Render checkbox options from a declarative collection while preserving their order.',
  ],
  [
    'Data-driven options',
    'Map values, labels, descriptions and state from rows with configurable field names.',
  ],
  [
    'Value as an array',
    'Select values of different types and inspect the current array in option order.',
  ],
  [
    'Descriptions and helper text',
    'Associate secondary option descriptions with their native checkbox controls.',
  ],
  [
    'Icons and images',
    'Show a decorative icon or a safely sourced image beside each option.',
  ],
  [
    'Groups and headings',
    'Organize choices under visible group headings without changing their values.',
  ],
  [
    'Hierarchical options',
    'Represent parent and child choices while keeping each child independently selectable.',
  ],
  [
    'Async option loading',
    'Load options on demand and expose a status while the promise is pending.',
  ],
  [
    'Search and filter',
    'Filter visible choices by label, description or tag without changing selections.',
  ],
  [
    'Custom option rendering',
    'Add a custom text renderer while keeping option labels and controls accessible.',
  ],
  [
    'Disabled and hidden options',
    'Disable an option or remove it from the rendered list without losing its data.',
  ],
  [
    'Metadata and tags',
    'Display structured metadata and descriptive tags with each option.',
  ],
] as const;

export function checkboxGroupOptionsExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHECK-A01-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox group feature: ${featureId}`);

  return example(
    {
      featureId,
      title: feature[0],
      description: feature[1],
      expectedBehavior: feature[1],
      controls:
        index === 8
          ? [
              {
                name: 'query',
                label: 'Filter options',
                type: 'text',
                default: 'security',
              },
            ]
          : [],
      api: [
        {
          kind: 'property',
          name: 'options',
          type: 'readonly unknown[]',
          description: 'Options to render, including nested children.',
        },
        {
          kind: 'property',
          name: 'fields',
          type: 'WarCheckboxGroupFields',
          description: 'Maps option fields from data rows.',
        },
        {
          kind: 'property',
          name: 'value',
          type: 'readonly unknown[]',
          description: 'Controlled selected values.',
        },
        {
          kind: 'event',
          name: 'war-checkbox-group-change',
          description: 'Reports the applied value array.',
        },
      ],
      render: (target, values) =>
        renderCheckboxGroupOptionsExample(featureId, target, values),
    },
    (frame) => {
      const childTag =
        frame === 'html'
          ? 'war-checkbox'
          : frame === 'angular'
            ? 'war-checkbox-angular'
            : 'WarCheckbox';
      const children =
        index === 0
          ? `\n  <${childTag} value="email" label="Email updates"></${childTag}>\n  <${childTag} value="security" label="Security alerts"></${childTag}>\n`
          : '';
      return source(frame, children, [
        ['aria-label', 'Notification preferences'],
      ]);
    },
  );
}

export async function renderCheckboxGroupOptionsExample(
  featureId: string,
  target: HTMLElement,
  values: Readonly<Record<string, string | boolean | number>> = {},
): Promise<void> {
  await import('@warlockcode/warui');
  const index = Number(featureId.slice(-2));
  const group = target.ownerDocument.createElement(
    'war-checkbox-group',
  ) as GroupElement;
  group.id = `demo-${featureId.toLowerCase()}`;
  group.label = 'Notification preferences';
  group.name = 'notifications';
  group.options = index === 1 ? [] : sample(index);
  group.filterable = index === 9;
  if (index === 1) {
    for (const [value, label] of [
      ['email', 'Email updates'],
      ['security', 'Security alerts'],
    ]) {
      const checkbox = target.ownerDocument.createElement('war-checkbox');
      checkbox.setAttribute('value', value);
      checkbox.setAttribute('label', label);
      group.append(checkbox);
    }
  }
  if (index === 2) {
    group.fields = { value: 'key', label: 'title', description: 'help' };
    group.options = [
      { key: 1, title: 'Daily summary', help: 'One email each morning' },
      { key: 2, title: 'Product news', help: 'Occasional product updates' },
    ];
  }
  if (index === 3) {
    group.value = ['research', 20];
    group.defaultValue = [20];
  }
  if (index === 9) group.query = String(values.query ?? 'security');
  if (index === 10)
    group.renderOption = (option) =>
      `Custom: ${(option as Option).label ?? ''}`;
  if (index === 8) {
    group.setOptionsLoader(async () => {
      await new Promise((resolve) => setTimeout(resolve, 150));
      return sample(8);
    });
  }
  const summary = target.ownerDocument.createElement('output');
  summary.setAttribute('aria-live', 'polite');
  const update = (): void => {
    summary.textContent = `Selected: ${JSON.stringify(group.selectedValues)}`;
  };
  group.addEventListener('war-checkbox-group-change', update);
  update();
  target.append(group, summary);
  if (index === 8) {
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Load options';
    button.addEventListener('click', () => void group.loadOptions());
    target.append(button);
  }
}
