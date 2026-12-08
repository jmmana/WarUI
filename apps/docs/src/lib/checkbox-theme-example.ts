import type { WarCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';

const features = [
  ['Design tokens', 'Tune component variables with semantic-token fallbacks.'],
  [
    'Light and dark themes',
    'Switch the color scheme or follow the operating-system preference.',
  ],
  ['High contrast', 'Use a high-contrast palette with stronger outlines.'],
  [
    'Density presets',
    'Adjust label spacing for compact, comfortable, and spacious layouts.',
  ],
  [
    'Shadow parts',
    'Style stable internal parts without reaching through the shadow boundary.',
  ],
  [
    'Accent mapping',
    'Map primary, success, warning, danger, and neutral accents.',
  ],
  [
    'Motion tokens',
    'Set a bounded animation duration and respect reduced motion.',
  ],
  ['Brand tokens', 'Override brand tokens for a white-label design system.'],
  [
    'Token layers',
    'Let component tokens inherit shared semantic design tokens.',
  ],
  [
    'Runtime theme switching',
    'Switch the theme through one reflected property.',
  ],
  [
    'Token inspection',
    'Inspect the component token values for documentation and diagnostics.',
  ],
  ['Print tokens', 'Use a monochrome print treatment with motion removed.'],
] as const;

export function checkboxThemeExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A08-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox theme feature: ${featureId}`);
  return {
    featureId,
    title: feature[0],
    description: feature[1],
    expectedBehavior: feature[1],
    element: 'war-checkbox',
    controls: [
      {
        name: 'theme',
        label: 'Theme',
        type: 'select',
        default: 'auto',
        options: ['auto', 'light', 'dark', 'high-contrast'].map((value) => ({
          value,
          label: value,
        })),
      },
      {
        name: 'density',
        label: 'Density',
        type: 'select',
        default: 'comfortable',
        options: ['compact', 'comfortable', 'spacious'].map((value) => ({
          value,
          label: value,
        })),
      },
      {
        name: 'color',
        label: 'Accent',
        type: 'select',
        default: 'primary',
        options: ['primary', 'success', 'warning', 'danger', 'neutral'].map(
          (value) => ({ value, label: value }),
        ),
      },
      {
        name: 'animationDuration',
        label: 'Motion duration (ms)',
        type: 'number',
        default: 120,
        min: 0,
        max: 2000,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'theme, density, color, animationDuration',
        description: 'Configure theme, spacing, accent, and motion.',
      },
      {
        kind: 'property',
        name: '--war-checkbox-brand-*',
        description: 'Override brand-specific CSS custom properties.',
      },
      {
        kind: 'method',
        name: 'getDesignTokens',
        description: 'Return the exposed semantic and component token values.',
      },
      {
        kind: 'slot',
        name: 'Shadow Parts',
        description:
          'Style row, control, indicator, label, description, error, and other public parts.',
      },
    ],
    sources: {
      html: '<war-checkbox theme="auto" density="comfortable" color="primary" label="Email updates"></war-checkbox>',
      react:
        '<WarCheckbox theme="auto" density="comfortable" color="primary" label="Email updates" />',
      angular:
        '<war-checkbox theme="auto" density="comfortable" color="primary" label="Email updates"></war-checkbox>',
      vue: '<WarCheckbox theme="auto" density="comfortable" color="primary" label="Email updates" />',
      blazor:
        '<WarCheckbox Theme="auto" Density="comfortable" Color="primary" Label="Email updates" />',
    },
    async render(target, values) {
      const { WarCheckbox: Checkbox } = await import('@warlockcode/warui');
      const checkbox = new Checkbox() as WarCheckbox;
      checkbox.label = 'Email updates';
      checkbox.theme = String(values.theme ?? 'auto') as WarCheckbox['theme'];
      checkbox.density = String(
        values.density ?? 'comfortable',
      ) as WarCheckbox['density'];
      checkbox.color = String(
        values.color ?? 'primary',
      ) as WarCheckbox['color'];
      checkbox.animationDuration = Number(values.animationDuration ?? 120);
      checkbox.checked = true;
      target.append(checkbox);
      const report = document.createElement('pre');
      report.textContent = JSON.stringify(checkbox.getDesignTokens(), null, 2);
      target.append(report);
    },
  };
}
