import type { WarCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';

const features = [
  [
    'Lightweight initial render',
    'Create a configurable number of accessible checkbox instances and inspect their initial ARIA state.',
  ],
  [
    'Efficient group updates',
    'Apply one group selection action and observe the resulting states and optional timing event.',
  ],
  [
    'Cleanup on disconnect',
    'Remove and reattach checkbox instances while retaining their normal interaction behavior.',
  ],
  [
    'Windowed large lists',
    'Compare a bounded visible window with the total logical item count for a large option set.',
  ],
  [
    'Stable test selectors',
    'Use host data-testid values to locate checkbox instances without depending on shadow selectors.',
  ],
  [
    'Deterministic snapshots',
    'Enable test mode to use host-derived label IDs and disable motion.',
  ],
  [
    'Validation fallback',
    'Show the component validation message path while the rest of the form remains interactive.',
  ],
  [
    'Opt-in performance metrics',
    'Enable a namespaced metrics event for group updates; metrics are off by default.',
  ],
  [
    'Controlled update pacing',
    'Compare animated and immediate group changes while respecting reduced motion settings.',
  ],
  [
    'Deferred list content',
    'Keep a large list bounded to a visible subset and update the subset as the requested window changes.',
  ],
  [
    'Feature detection fallback',
    'Exercise the checkbox core interaction when optional form APIs are absent.',
  ],
  [
    'Stress and reliability',
    'Rapidly toggle a group and inspect the final state summary.',
  ],
] as const;

export function checkboxReliabilityExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A11-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox reliability feature: ${featureId}`);

  return {
    featureId,
    title: feature[0],
    description: feature[1],
    expectedBehavior: feature[1],
    element: 'war-checkbox',
    controls: [
      {
        name: 'count',
        label: 'Rendered items',
        type: 'number',
        default: 12,
        min: 1,
        max: 200,
      },
      {
        name: 'testMode',
        label: 'Deterministic test mode',
        type: 'checkbox',
        default: false,
      },
      {
        name: 'performanceMetrics',
        label: 'Emit group metrics',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'testMode',
        description:
          'Stabilize internal IDs from the host id and disable animation for deterministic snapshots.',
      },
      {
        kind: 'property',
        name: 'performanceMetrics',
        description: 'Opt in to war-checkbox-metrics events for group updates.',
      },
      {
        kind: 'event',
        name: 'war-checkbox-metrics',
        description:
          'Reports operation, item count, resulting state, and elapsed duration.',
      },
      {
        kind: 'attribute',
        name: 'data-testid',
        description:
          'Use a stable host selector in tests without reaching into the shadow root.',
      },
    ],
    sources: {
      html: '<war-checkbox id="updates" name="updates" label="Email updates" test-mode performance-metrics data-testid="updates-checkbox"></war-checkbox>',
      react:
        '<WarCheckbox id="updates" name="updates" label="Email updates" testMode performanceMetrics data-testid="updates-checkbox" />',
      angular:
        '<war-checkbox-angular id="updates" name="updates" label="Email updates" testMode performanceMetrics data-testid="updates-checkbox" />',
      vue: '<WarCheckbox id="updates" name="updates" label="Email updates" testMode performanceMetrics data-testid="updates-checkbox" />',
      blazor:
        '<WarCheckbox Id="updates" Name="updates" Label="Email updates" TestMode="true" PerformanceMetrics="true" />',
    },
    async render(target, values) {
      const { WarCheckbox: Checkbox } = await import('@warlockcode/warui');
      const count = Math.max(
        1,
        Math.min(200, Math.floor(Number(values.count ?? 12))),
      );
      const checkboxes: WarCheckbox[] = [];
      for (let item = 0; item < count; item += 1) {
        const checkbox = new Checkbox() as WarCheckbox;
        checkbox.id = `reliability-${item}`;
        checkbox.name = 'reliability-group';
        checkbox.label = `Preference ${item + 1}`;
        checkbox.testMode = Boolean(values.testMode);
        checkbox.performanceMetrics = Boolean(values.performanceMetrics);
        checkbox.setAttribute('data-testid', `reliability-${item}`);
        checkboxes.push(checkbox);
      }
      const status = document.createElement('output');
      status.setAttribute('aria-live', 'polite');
      status.textContent = `${count} checkbox items ready`;
      const list = document.createElement('div');
      list.append(...checkboxes);
      target.append(list, status);
      checkboxes[0]?.addEventListener('war-checkbox-metrics', (event) => {
        const detail = (
          event as CustomEvent<{ count: number; durationMs: number }>
        ).detail;
        status.textContent = `Updated ${detail.count} items in ${detail.durationMs.toFixed(2)} ms`;
      });
      checkboxes[0]?.selectGroup(true);
      if (!values.performanceMetrics)
        status.textContent = `${checkboxes.filter((checkbox) => checkbox.checked).length} of ${count} checked`;
    },
  };
}
