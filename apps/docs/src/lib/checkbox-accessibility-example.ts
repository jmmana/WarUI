import type { WarCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';

const features = [
  [
    'Checkbox semantics',
    'Expose checkbox role and false, true, and mixed states.',
  ],
  ['Accessible name', 'Use the visible label or an explicit accessible name.'],
  ['Keyboard activation', 'Activate from the keyboard with Space and Enter.'],
  [
    'Visible focus',
    'Keep keyboard focus visible with a configurable focus ring.',
  ],
  ['High contrast', 'Use system colors in forced-colors mode.'],
  [
    'Reduced motion',
    'Remove state animation when reduced motion is requested.',
  ],
  [
    'State announcements',
    'Optionally announce state changes through a polite live region.',
  ],
  [
    'Disabled and read-only',
    'Expose distinct states while blocking prohibited input.',
  ],
  [
    'Required and invalid',
    'Expose required and invalid constraints to assistive technology.',
  ],
  ['Touch target', 'Keep the activation surface at least 24 CSS pixels.'],
  [
    'Group navigation',
    'Move among same-name checkboxes with directional keys.',
  ],
  [
    'Accessibility test hooks',
    'Read stable state, disabled, and invalid data attributes.',
  ],
] as const;

export function checkboxAccessibilityExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A07-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox accessibility feature: ${featureId}`);
  return {
    featureId,
    title: feature[0],
    description: feature[1],
    expectedBehavior: feature[1],
    element: 'war-checkbox',
    controls: [
      {
        name: 'checked',
        label: 'Checked',
        type: 'checkbox',
        default: index === 0,
      },
      {
        name: 'disabled',
        label: 'Disabled',
        type: 'checkbox',
        default: index === 7,
      },
      {
        name: 'required',
        label: 'Required',
        type: 'checkbox',
        default: index === 8,
      },
      {
        name: 'announceChanges',
        label: 'Announce changes',
        type: 'checkbox',
        default: index === 6,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'label, ariaLabel, ariaDescribedBy',
        description: 'Set an accessible name and description.',
      },
      {
        kind: 'property',
        name: 'focusRing, announceChanges, disabled, readOnly',
        description: 'Configure keyboard and assistive-technology behavior.',
      },
      {
        kind: 'property',
        name: 'hitTarget, name',
        description: 'Set a minimum interaction size and group navigation.',
      },
    ],
    sources: {
      html: '<war-checkbox label="Email updates" announce-changes required></war-checkbox>',
      react: '<WarCheckbox label="Email updates" announceChanges required />',
      angular:
        '<war-checkbox label="Email updates" announce-changes required></war-checkbox>',
      vue: '<WarCheckbox label="Email updates" announceChanges required />',
      blazor:
        '<WarCheckbox Label="Email updates" AnnounceChanges="true" Required="true" />',
    },
    async render(target, values) {
      const { WarCheckbox: Checkbox } = await import('@warlockcode/warui');
      const labels =
        index === 10 ? ['Email', 'SMS', 'Product news'] : ['Email updates'];
      for (const [position, label] of labels.entries()) {
        const checkbox = new Checkbox() as WarCheckbox;
        checkbox.name =
          index === 10 ? 'notification-group' : 'accessibility-example';
        checkbox.value = label.toLowerCase().replaceAll(' ', '-');
        checkbox.label = label;
        checkbox.checked = index === 0 && position === 0;
        checkbox.disabled = Boolean(values.disabled);
        checkbox.required = Boolean(values.required);
        checkbox.announceChanges = Boolean(values.announceChanges);
        checkbox.hitTarget = 40;
        target.append(checkbox);
      }
    },
  };
}
