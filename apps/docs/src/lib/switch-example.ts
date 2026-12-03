import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-switch',
  names: {
    html: 'war-switch',
    react: 'WarSwitch',
    angular: 'war-switch-angular',
    vue: 'WarSwitch',
    blazor: 'WarSwitch',
  },
});

export { check, choice };
export const switchSource = source;
export const switchExample = example;

export interface LiveSwitch extends HTMLElement {
  [key: string]: unknown;
}

/** A switch plus a status line that prints every `war-change` it fires. */
export function liveSwitch(
  target: HTMLElement,
  label: string,
  attributes: readonly Attribute[] = [],
  setup: (element: LiveSwitch) => void = () => {},
): LiveSwitch {
  const doc = target.ownerDocument;
  const element = create(doc, label, attributes) as LiveSwitch;
  setup(element);
  const status = doc.createElement('output');
  status.textContent = 'No change yet.';
  element.addEventListener('war-change', (event) => {
    const { state, value, cause } = (
      event as CustomEvent<{ state: string; value: string; cause: string }>
    ).detail;
    status.textContent = `${cause}: ${state}${value ? ` (value "${value}")` : ''}`;
  });
  const line = doc.createElement('div');
  line.append(status);
  target.append(element, line);
  return element;
}

/** A button that runs an action on the switch. */
export function actionButton(
  target: HTMLElement,
  label: string,
  action: () => void,
): HTMLButtonElement {
  const button = target.ownerDocument.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', action);
  target.append(button);
  return button;
}
