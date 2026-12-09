import type { WarCheckbox } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';

const features = [
  [
    'Pointer activation',
    'Click or tap the control or label and see the pressed state.',
  ],
  [
    'Keyboard activation',
    'Use Space or Enter while focused to change the checked state.',
  ],
  [
    'Expanded hit target',
    'Keep the visible box compact while increasing its accessible touch target.',
  ],
  [
    'Nested interactive content',
    'Activate a link inside the label without toggling the checkbox.',
  ],
  [
    'Focus retention',
    'Pointer activation focuses the checkbox so keyboard interaction stays in context.',
  ],
  [
    'Rapid activation protection',
    'Optionally coalesce accidental rapid repeated activations.',
  ],
  [
    'Touch pressed feedback',
    'Show touch-specific pressed feedback and respect reduced motion.',
  ],
  [
    'Scroll gesture protection',
    'Dragging across a checkbox list does not toggle a control.',
  ],
  [
    'Disabled and read-only blocking',
    'Blocked user attempts leave state and events unchanged.',
  ],
  [
    'Context menu handling',
    'Listen for a namespaced cancellable context-menu event or suppress the browser menu.',
  ],
  [
    'Autofocus on mount',
    'Focus the checkbox on mount only when no other element has focus.',
  ],
  [
    'Programmatic activation',
    'Call activate() to follow the same input and change event path as user activation.',
  ],
] as const;

const sources = {
  html: '<war-checkbox label="Accept terms" hit-target="44" debounce-activation></war-checkbox>',
  react:
    '<WarCheckbox label="Accept terms" hitTarget={44} debounceActivation />',
  angular:
    '<war-checkbox label="Accept terms" [hitTarget]="44" [debounceActivation]="true"></war-checkbox>',
  vue: '<WarCheckbox label="Accept terms" :hit-target="44" debounce-activation />',
  blazor:
    '<WarCheckbox Label="Accept terms" HitTarget="44" DebounceActivation="true" />',
} as const;

export function checkboxInteractionExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A04-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox interaction feature: ${featureId}`);
  const controls: Control[] = [
    {
      name: 'hitTarget',
      label: 'Hit target (px)',
      type: 'number',
      default: index === 2 ? 52 : 40,
      min: 24,
      max: 128,
    },
    {
      name: 'debounceActivation',
      label: 'Protect against rapid repeats',
      type: 'checkbox',
      default: index === 5,
    },
    {
      name: 'preventContextMenu',
      label: 'Suppress browser context menu',
      type: 'checkbox',
      default: index === 9,
    },
    {
      name: 'autoFocus',
      label: 'Autofocus on mount',
      type: 'checkbox',
      default: index === 10,
    },
    {
      name: 'disabled',
      label: 'Disabled',
      type: 'checkbox',
      default: index === 8,
    },
    { name: 'readOnly', label: 'Read only', type: 'checkbox', default: false },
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
        name: 'hitTarget',
        type: 'number',
        description:
          'Minimum logical inline and block size in pixels; values are clamped to 24–128.',
      },
      {
        kind: 'property',
        name: 'debounceActivation, activationThreshold',
        description:
          'Coalesce rapid pointer and keyboard attempts when enabled.',
      },
      {
        kind: 'property',
        name: 'autoFocus, preventContextMenu',
        description:
          'Opt into safe initial focus or suppression of the native context menu.',
      },
      {
        kind: 'method',
        name: 'activate()',
        description:
          'Request a user-equivalent activation with input and change events.',
      },
      {
        kind: 'event',
        name: 'war-context-menu',
        description: 'Cancellable context-menu event with pointer coordinates.',
      },
    ],
    sources,
    async render(target, values) {
      const { WarCheckbox: Checkbox } = await import('@warlockcode/warui');
      const checkbox = new Checkbox() as WarCheckbox;
      checkbox.label = 'Accept terms and conditions';
      checkbox.hitTarget = Number(values.hitTarget ?? 40);
      checkbox.debounceActivation = Boolean(values.debounceActivation);
      checkbox.preventContextMenu = Boolean(values.preventContextMenu);
      checkbox.autoFocus = Boolean(values.autoFocus);
      checkbox.disabled = Boolean(values.disabled);
      checkbox.readOnly = Boolean(values.readOnly);
      target.append(checkbox);
      const activate = target.ownerDocument.createElement('button');
      activate.type = 'button';
      activate.textContent = 'Activate checkbox';
      activate.addEventListener('click', () => checkbox.activate());
      target.append(activate);
      const status = target.ownerDocument.createElement('output');
      status.setAttribute('aria-live', 'polite');
      const update = () => {
        status.textContent = `checked=${checkbox.checked}`;
      };
      checkbox.addEventListener('war-change', update);
      target.append(status);
      update();
    },
  };
}
