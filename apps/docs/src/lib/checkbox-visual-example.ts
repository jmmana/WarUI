import type { WarCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';

const features = [
  [
    'Control size',
    'Choose a compact, medium, or large indicator while keeping the touch target accessible.',
  ],
  ['Indicator shape', 'Choose square, rounded, or circular indicator corners.'],
  [
    'Semantic accent color',
    'Use theme tokens for primary, success, warning, danger, or neutral accents.',
  ],
  [
    'Density spacing',
    'Adjust the logical gap between the indicator and its content.',
  ],
  [
    'Custom checked mark',
    'Provide a checked mark as text or through the checked-icon slot.',
  ],
  [
    'Custom mixed mark',
    'Provide a mixed mark as text or through the indeterminate-icon slot.',
  ],
  [
    'Outlined and filled styles',
    'Switch between outlined unchecked and filled checked presentations.',
  ],
  [
    'Focus and hover feedback',
    'Use keyboard focus feedback and respect the focus-ring preference.',
  ],
  [
    'Motion and reduced motion',
    'Set a bounded transition duration; operating-system reduced motion disables animation.',
  ],
  [
    'Invalid state',
    'Expose invalid state to assistive technology and emphasize the indicator border.',
  ],
  [
    'Pending state',
    'Show a busy indicator and prevent changes while the value is loading.',
  ],
  [
    'Print presentation',
    'Print checked and mixed symbols in monochrome without shadows or motion.',
  ],
] as const;

const sources = {
  html: '<war-checkbox label="Email updates" size="md" shape="rounded" color="primary" checked></war-checkbox>',
  react:
    '<WarCheckbox label="Email updates" size="md" shape="rounded" color="primary" checked />',
  angular:
    '<war-checkbox label="Email updates" size="md" shape="rounded" color="primary" checked></war-checkbox>',
  vue: '<WarCheckbox label="Email updates" size="md" shape="rounded" color="primary" checked />',
  blazor:
    '<WarCheckbox Label="Email updates" Size="md" Shape="rounded" Color="primary" Checked="true" />',
} as const;

export function checkboxVisualExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A03-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox visual feature: ${featureId}`);
  const select = (
    name: string,
    label: string,
    value: string,
    options: string[],
  ) => ({
    name,
    label,
    type: 'select' as const,
    default: value,
    options: options.map((option) => ({ value: option, label: option })),
  });
  const controls = [
    select('size', 'Size', 'md', ['sm', 'md', 'lg']),
    select('shape', 'Shape', 'rounded', ['square', 'rounded', 'circle']),
    select('color', 'Color', 'primary', [
      'primary',
      'success',
      'warning',
      'danger',
      'neutral',
    ]),
    select('density', 'Density', 'comfortable', [
      'compact',
      'comfortable',
      'spacious',
    ]),
    select('variant', 'Style', 'filled', ['outlined', 'filled']),
    {
      name: 'checked',
      label: 'Checked',
      type: 'checkbox' as const,
      default: true,
    },
    {
      name: 'invalid',
      label: 'Invalid',
      type: 'checkbox' as const,
      default: index === 9,
    },
    {
      name: 'loading',
      label: 'Loading',
      type: 'checkbox' as const,
      default: index === 10,
    },
    {
      name: 'focusRing',
      label: 'Focus ring',
      type: 'checkbox' as const,
      default: true,
    },
    {
      name: 'animated',
      label: 'Animate',
      type: 'checkbox' as const,
      default: true,
    },
  ];
  return {
    featureId,
    title: feature[0],
    description: feature[1],
    expectedBehavior: feature[1],
    element: 'war-checkbox',
    controls,
    api: [
      {
        kind: 'property',
        name: 'size, shape, color, density, variant',
        description:
          'Configure the visual presentation with semantic values and theme tokens.',
      },
      {
        kind: 'property',
        name: 'checkedIcon, indeterminateIcon',
        description: 'Set fallback mark text or use the named icon slots.',
      },
      {
        kind: 'property',
        name: 'focusRing, animated, animationDuration',
        description: 'Configure focus and motion preferences.',
      },
      {
        kind: 'property',
        name: 'invalid, loading',
        description: 'Expose invalid or pending state accessibly.',
      },
      {
        kind: 'slot',
        name: 'checked-icon, indeterminate-icon',
        description: 'Supply custom checked and mixed-state marks.',
      },
    ],
    sources,
    async render(target, values) {
      const { WarCheckbox: Checkbox } = await import('@warlockcode/warui');
      const checkbox = new Checkbox() as WarCheckbox;
      checkbox.label = 'Email updates';
      checkbox.size = String(values.size ?? 'md') as WarCheckbox['size'];
      checkbox.shape = String(
        values.shape ?? 'rounded',
      ) as WarCheckbox['shape'];
      checkbox.color = String(
        values.color ?? 'primary',
      ) as WarCheckbox['color'];
      checkbox.density = String(
        values.density ?? 'comfortable',
      ) as WarCheckbox['density'];
      checkbox.variant = String(
        values.variant ?? 'filled',
      ) as WarCheckbox['variant'];
      checkbox.checked = Boolean(values.checked);
      checkbox.indeterminate = index === 5;
      checkbox.checkedIcon = index === 4 ? '✔' : '';
      checkbox.indeterminateIcon = index === 5 ? '—' : '';
      checkbox.invalid = Boolean(values.invalid);
      checkbox.loading = Boolean(values.loading);
      checkbox.focusRing = Boolean(values.focusRing);
      checkbox.animated = Boolean(values.animated);
      checkbox.animationDuration = 160;
      target.append(checkbox);
    },
  };
}
