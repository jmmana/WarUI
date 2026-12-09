import type { WarCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';

const features = [
  [
    'Binary checked and unchecked states',
    'Toggle the checkbox and compare its state, accessible value, and submitted value.',
  ],
  [
    'Indeterminate state',
    'Set and clear the mixed state independently from the checked value.',
  ],
  [
    'Controlled and uncontrolled modes',
    'Compare parent-controlled state with state owned by the checkbox.',
  ],
  [
    'Value association for form submission',
    'Submit two same-name checkboxes and inspect only selected values.',
  ],
  [
    'Read-only state',
    'Keep a focused, readable checkbox while blocking user changes.',
  ],
  [
    'Disabled state',
    'Disable the checkbox and verify pointer and keyboard activation are blocked.',
  ],
  [
    'Input and change event timing',
    'Activate the control and inspect the namespaced input and change event sequence.',
  ],
  [
    'Default checked on first render',
    'Start checked by default, change the value, and reset to the initial state.',
  ],
  ['Tri-state cycle', 'Enable the optional unchecked, mixed, checked cycle.'],
  [
    'State persistence',
    'Save the selection under a storage key and restore it in a fresh instance.',
  ],
  [
    'Programmatic state methods',
    'Call check, uncheck, toggle, and setIndeterminate directly.',
  ],
  [
    'Value coercion and type safety',
    'Inspect predictable boolean coercion for common and unexpected inputs.',
  ],
] as const;

export function checkboxExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A01-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox feature: ${featureId}`);

  return {
    featureId,
    title: feature[0],
    description: feature[1],
    expectedBehavior: feature[1],
    element: 'war-checkbox',
    controls: [
      {
        name: 'defaultChecked',
        label: 'Start checked',
        type: 'checkbox',
        default: index === 7,
      },
      {
        name: 'triState',
        label: 'Tri-state cycle',
        type: 'checkbox',
        default: index === 8,
      },
      {
        name: 'readOnly',
        label: 'Read-only',
        type: 'checkbox',
        default: index === 4,
      },
      {
        name: 'disabled',
        label: 'Disabled',
        type: 'checkbox',
        default: index === 5,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'checked',
        type: 'boolean',
        description: 'Current checked state.',
      },
      {
        kind: 'property',
        name: 'indeterminate',
        type: 'boolean',
        description: 'Independent mixed visual and accessibility state.',
      },
      {
        kind: 'method',
        name: 'check, uncheck, toggle, setIndeterminate',
        description: 'Imperative state controls.',
      },
      {
        kind: 'event',
        name: 'war-input, war-change',
        description: 'Namespaced state transition events.',
      },
    ],
    sources: {
      html: '<form><war-checkbox name="news" value="weekly" label="Weekly news" checked></war-checkbox><button>Submit</button></form>',
      react:
        '<WarCheckbox label="Weekly news" checked={enabled} onChange={(event) => setEnabled(event.detail.checked)} />',
      angular:
        '<war-checkbox label="Weekly news" [checked]="enabled()" (war-change)="enabled.set($event.detail.checked)" />',
      vue: '<WarCheckbox label="Weekly news" v-model:checked="enabled" />',
      blazor: '<WarCheckbox Checked="@enabled" Label="Weekly news" />',
    },
    async render(target, values) {
      const { WarCheckbox } = await import('@warlockcode/warui');
      const document = target.ownerDocument;
      const checkbox = new WarCheckbox() as WarCheckbox;
      checkbox.name = 'newsletter';
      checkbox.value = 'weekly';
      checkbox.label = String(values.label ?? 'Weekly newsletter');
      checkbox.labelPosition = String(values.labelPosition ?? 'end') as
        'start' | 'end';
      checkbox.description = String(values.description ?? '');
      checkbox.required = Boolean(values.required);
      checkbox.hideLabel = Boolean(values.hideLabel);
      checkbox.ariaLabel = String(values.ariaLabel ?? '');
      checkbox.labelWrap =
        values.labelWrap === undefined ? true : Boolean(values.labelWrap);
      checkbox.align = String(values.align ?? 'start') as 'start' | 'center';
      checkbox.layout = String(values.layout ?? 'stacked') as
        'inline' | 'stacked';
      checkbox.helperText = String(values.helperText ?? '');
      checkbox.error = String(values.error ?? '');
      checkbox.defaultChecked = Boolean(values.defaultChecked);
      checkbox.triState = Boolean(values.triState);
      checkbox.readOnly = Boolean(values.readOnly);
      checkbox.disabled = Boolean(values.disabled);
      checkbox.persist = index === 9;
      checkbox.storageKey = 'checkbox-example';
      if (Boolean(values.richLabel)) {
        const content = document.createElement('span');
        content.slot = 'label';
        content.append(document.createTextNode('Accept the '));
        const link = document.createElement('a');
        link.href = '#terms';
        link.textContent = 'terms of service';
        content.append(link);
        checkbox.append(content);
      }
      const output = document.createElement('output');
      output.setAttribute('aria-live', 'polite');
      output.style.display = 'block';
      const log = document.createElement('ol');
      log.setAttribute('aria-label', 'Checkbox event log');
      const refresh = () => {
        output.textContent = `checked=${checkbox.checked}; indeterminate=${checkbox.indeterminate}; submitted value=${checkbox.checked ? checkbox.value : '(empty)'}`;
      };
      checkbox.addEventListener('war-input', () => {
        const item = document.createElement('li');
        item.textContent = `war-input: checked=${checkbox.checked}`;
        log.append(item);
      });
      checkbox.addEventListener('war-change', () => {
        const item = document.createElement('li');
        item.textContent = `war-change: checked=${checkbox.checked}`;
        log.append(item);
        queueMicrotask(refresh);
      });
      target.append(checkbox, output, log);
      const controls: Array<[string, () => void]> = [
        ['Check', () => checkbox.check()],
        ['Uncheck', () => checkbox.uncheck()],
        ['Toggle', () => checkbox.toggle()],
        ['Set mixed', () => checkbox.setIndeterminate()],
        ['Reset', () => checkbox.reset()],
      ];
      for (const [label, run] of controls) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => {
          run();
          queueMicrotask(refresh);
        });
        target.append(button);
      }
      const submit = document.createElement('button');
      submit.type = 'submit';
      submit.textContent = 'Inspect FormData';
      submit.addEventListener('click', refresh);
      target.append(submit);
      refresh();
    },
  };
}
