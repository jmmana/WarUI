import type { WarTriStateCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';

type Setup = (
  checkbox: WarTriStateCheckbox,
  target: HTMLElement,
  values: Parameters<Example['render']>[1],
  refresh: () => void,
) => void | Promise<void>;

export function triStateExample(
  config: Pick<
    Example,
    | 'featureId'
    | 'title'
    | 'description'
    | 'expectedBehavior'
    | 'api'
    | 'controls'
  >,
  setup: Setup,
): Example {
  return {
    ...config,
    element: 'war-tri-state-checkbox',
    sources: {
      html: '<war-tri-state-checkbox label="Project access" default-state="indeterminate"></war-tri-state-checkbox>',
      react:
        '<WarTriStateCheckbox label="Project access" defaultState="indeterminate" />',
      angular:
        '<war-tri-state-checkbox-angular label="Project access" defaultState="indeterminate" />',
      vue: '<WarTriStateCheckbox label="Project access" default-state="indeterminate" />',
      blazor:
        '<WarTriStateCheckbox Label="Project access" DefaultState="indeterminate" />',
    },
    async render(target, values) {
      await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const control = doc.createElement('war-tri-state-checkbox');
      control.label = 'Project access';
      const output = doc.createElement('output');
      output.style.display = 'block';
      output.setAttribute('aria-live', 'off');
      const refresh = () => {
        output.textContent = `State: ${control.getState()} · Value: ${control.value} · Dirty: ${control.dirty} · Touched: ${control.touched}`;
      };
      target.append(control, output);
      await setup(control, target, values, refresh);
      control.addEventListener('war-change', () => queueMicrotask(refresh));
      control.addEventListener('focusout', () => queueMicrotask(refresh));
      await control.updateComplete;
      refresh();
    },
  };
}

export function action(
  target: HTMLElement,
  label: string,
  run: () => void,
): void {
  const button = target.ownerDocument.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', run);
  target.append(button);
}
