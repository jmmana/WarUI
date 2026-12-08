import type { WarCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';

const features = [
  [
    'React component and refs',
    'Bind checked state in React and expose focus and other imperative methods through a ref.',
  ],
  [
    'Angular standalone forms',
    'Use the standalone Angular adapter with inputs, outputs, and form control integration.',
  ],
  [
    'Vue component and events',
    'Use the Vue adapter with typed props, slots, and emitted input and change events.',
  ],
  [
    'Blazor component and interop',
    'Bind checkbox parameters in Blazor and receive state changes through generated JS interop.',
  ],
  [
    'Plain JavaScript custom element',
    'Create, configure, append, and observe the Web Component using standard DOM APIs.',
  ],
  [
    'Native forms and FormData',
    'Associate the custom element with a form and inspect checked values at submission time.',
  ],
  [
    'Server rendering and hydration',
    'Render a stable custom-element host before client-side registration and preserve initial state.',
  ],
  [
    'Typed event payloads',
    'Consume the shared TypeScript detail contract for input and change events.',
  ],
  [
    'Controlled and uncontrolled state',
    'Compare parent-owned checked state with a default value managed by the component.',
  ],
  [
    'Form-library adapters',
    'Connect validation and dirty or touched state with framework form libraries.',
  ],
  [
    'Shadow DOM event retargeting',
    'Listen outside the shadow root and receive composed, bubbling custom events.',
  ],
  [
    'Tree-shakeable imports',
    'Import the checkbox entry point directly so unused components can be removed from bundles.',
  ],
] as const;

export function checkboxFrameworkExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A10-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox framework feature: ${featureId}`);

  return {
    featureId,
    title: feature[0],
    description: feature[1],
    expectedBehavior: feature[1],
    element: 'war-checkbox',
    controls: [
      {
        name: 'framework',
        label: 'Framework source',
        type: 'select',
        default: 'react',
        options: ['react', 'angular', 'vue', 'blazor', 'plain-js'].map(
          (value) => ({ value, label: value }),
        ),
      },
      { name: 'checked', label: 'Checked', type: 'checkbox', default: true },
      {
        name: 'label',
        label: 'Label',
        type: 'text',
        default: 'Accept the terms',
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'checked, defaultChecked, controlled',
        description: 'Choose who owns and updates the current state.',
      },
      {
        kind: 'event',
        name: 'war-input, war-change',
        description: 'Receive typed, bubbling state-change details.',
      },
      {
        kind: 'property',
        name: 'name, value, required',
        description: 'Participate in forms and native form data.',
      },
      {
        kind: 'method',
        name: 'focus, check, uncheck, toggle',
        description:
          'Use imperative methods through refs or framework interop.',
      },
    ],
    sources: {
      html: '<war-checkbox name="terms" value="accepted" label="Accept the terms"></war-checkbox>',
      react:
        'import { WarCheckbox } from \'@warlockcode/warui-react\';\n\n<WarCheckbox checked={accepted} label="Accept the terms" onChange={(event) => setAccepted(event.detail.checked)} />',
      angular:
        'import { WarCheckbox } from \'@warlockcode/warui-angular\';\n\n<war-checkbox-angular [checked]="accepted()" label="Accept the terms" (change)="accepted.set($event.detail.checked)" />',
      vue: 'import { WarCheckbox } from \'@warlockcode/warui-vue\';\n\n<WarCheckbox :checked="accepted" label="Accept the terms" @change="accepted = $event.detail.checked" />',
      blazor:
        '<WarCheckbox Label="Accept the terms" Checked="@accepted" OnChange="HandleChange" />',
    },
    async render(target, values) {
      const { WarCheckbox: Checkbox } = await import('@warlockcode/warui');
      const checkbox = new Checkbox() as WarCheckbox;
      checkbox.label = String(values.label ?? 'Accept the terms');
      checkbox.name = 'terms';
      checkbox.value = 'accepted';
      checkbox.checked = Boolean(values.checked ?? true);
      checkbox.addEventListener('war-change', (event) => {
        const detail = (event as CustomEvent<{ checked: boolean }>).detail;
        status.textContent = `Change event received outside the component: ${detail.checked ? 'checked' : 'not checked'}`;
      });
      target.append(checkbox);
      const status = document.createElement('output');
      status.setAttribute('aria-live', 'polite');
      status.textContent = `Ready to demonstrate ${String(values.framework ?? 'react')} integration`;
      target.append(status);
    },
  };
}
