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
  label: string;
  options: readonly unknown[];
  orientation: string;
  columns: number;
  variant: string;
  labelPosition: string;
  size: string;
  legend: string;
  caption: string;
  error: string;
  warning: string;
  success: string;
  maxVisible: number;
  maxHeight: number;
  indicator: string;
  selectedValues: readonly unknown[];
};

type Control = {
  name: string;
  label: string;
  type: 'select' | 'range' | 'toggle' | 'text';
  default: string | number | boolean;
  min?: number;
  max?: number;
  options?: string[];
};
const base = [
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
  {
    value: 'product',
    label: 'Product news',
    description: 'New features and releases',
  },
];
const features = [
  [
    'Vertical and horizontal layouts',
    'Arrange options in a column, a horizontal row or a wrapping flow.',
    'orientation',
    ['vertical', 'horizontal', 'wrap'],
  ],
  [
    'Multi-column grid',
    'Arrange choices in a fixed number of responsive columns.',
    'columns',
    [1, 2, 3, 4],
  ],
  [
    'Card-style options',
    'Present each choice as a selectable card with clear selected styling.',
    'variant',
    ['checkbox', 'card'],
  ],
  [
    'Button-style options',
    'Present options as toggle buttons while retaining checkbox semantics.',
    'variant',
    ['checkbox', 'button'],
  ],
  [
    'Switch-style options',
    'Use switch visuals in a settings list while retaining checkbox semantics.',
    'variant',
    ['checkbox', 'switch'],
  ],
  [
    'Label position',
    'Place the option label before or after its control.',
    'labelPosition',
    ['before', 'after'],
  ],
  [
    'Sizes and density',
    'Choose small, medium or large spacing and control size.',
    'size',
    ['small', 'medium', 'large'],
  ],
  [
    'Group legend and caption',
    'Add a visible group legend and supporting caption.',
    'legend',
    'Notification preferences',
  ],
  [
    'Validation styling',
    'Show linked error, warning and success feedback.',
    'error',
    true,
  ],
  [
    'Collapsible long lists',
    'Show a limited number of options and reveal the remaining count on demand.',
    'maxVisible',
    2,
  ],
  [
    'Scrollable list area',
    'Constrain the option area height so long lists can scroll.',
    'maxHeight',
    180,
  ],
  [
    'Checkbox indicator customization',
    'Choose a checkbox, circular or square indicator shape.',
    'indicator',
    ['checkbox', 'circle', 'square'],
  ],
] as const;

function controlFor(index: number): Control {
  const feature = features[index]!;
  const [name, setting] = [feature[2], feature[3]];
  if (Array.isArray(setting))
    return {
      name,
      label: feature[0],
      type: 'select',
      default: String(setting[0]),
      options: setting.map(String),
    };
  if (name === 'columns')
    return {
      name,
      label: feature[0],
      type: 'range',
      default: 2,
      min: 1,
      max: 4,
    };
  if (name === 'legend')
    return { name, label: feature[0], type: 'text', default: String(setting) };
  if (name === 'error')
    return { name, label: feature[0], type: 'toggle', default: false };
  if (name === 'maxVisible')
    return {
      name,
      label: feature[0],
      type: 'range',
      default: Number(setting),
      min: 1,
      max: 4,
    };
  if (name === 'maxHeight')
    return {
      name,
      label: feature[0],
      type: 'range',
      default: Number(setting),
      min: 100,
      max: 300,
    };
  return {
    name,
    label: feature[0],
    type: 'select',
    default: String(setting),
    options: ['checkbox', 'circle', 'square'],
  };
}

export function checkboxGroupAppearanceExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHECK-A03-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox group appearance feature: ${featureId}`);
  return example(
    {
      featureId,
      title: feature[0],
      description: feature[1],
      expectedBehavior: feature[1],
      controls: [controlFor(index)],
      api: [
        {
          kind: 'property',
          name: String(feature[2]),
          type: 'string | number | boolean',
          description: feature[1],
        },
        {
          kind: 'property',
          name: 'options',
          type: 'readonly unknown[]',
          description: 'Options displayed by the group.',
        },
        {
          kind: 'event',
          name: 'war-checkbox-group-change',
          description: 'Reports an applied selection change.',
        },
      ],
      render: (target, values) =>
        renderCheckboxGroupAppearanceExample(featureId, target, values),
    },
    (frame) => source(frame, '', [['aria-label', 'Notification preferences']]),
  );
}

export async function renderCheckboxGroupAppearanceExample(
  featureId: string,
  target: HTMLElement,
  values: Readonly<Record<string, string | boolean | number>> = {},
): Promise<void> {
  await import('@warlockcode/warui');
  const index = Number(featureId.slice(-2));
  const group = target.ownerDocument.createElement(
    'war-checkbox-group',
  ) as GroupElement;
  group.label = 'Notification preferences';
  group.options = base;
  group.orientation =
    index === 1 ? String(values.orientation ?? 'vertical') : 'vertical';
  group.columns = index === 2 ? Number(values.columns ?? 2) : 0;
  group.variant =
    index >= 3 && index <= 5
      ? String(values.variant ?? ['card', 'button', 'switch'][index - 3])
      : 'checkbox';
  group.labelPosition =
    index === 6 ? String(values.labelPosition ?? 'before') : 'after';
  group.size = index === 7 ? String(values.size ?? 'medium') : 'medium';
  group.legend =
    index === 8 ? String(values.legend ?? 'Notification preferences') : '';
  group.caption = index === 8 ? 'Choose the updates you want to receive.' : '';
  group.error =
    index === 9 && values.error ? 'Choose at least one update.' : '';
  group.warning = index === 9 ? 'Security alerts are recommended.' : '';
  group.success = index === 9 ? 'Your choices are saved locally.' : '';
  group.maxVisible = index === 10 ? Number(values.maxVisible ?? 2) : 0;
  group.maxHeight = index === 11 ? Number(values.maxHeight ?? 180) : 0;
  group.indicator =
    index === 12 ? String(values.indicator ?? 'checkbox') : 'checkbox';
  const output = target.ownerDocument.createElement('output');
  output.setAttribute('aria-live', 'polite');
  const update = (): void => {
    output.textContent = `Selected: ${JSON.stringify(group.selectedValues)}`;
  };
  group.addEventListener('war-checkbox-group-change', update);
  update();
  target.append(group, output);
}
