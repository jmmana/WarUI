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

export interface SwitchFeature {
  title: string;
  text: string;
  label: string;
  attrs: readonly Attribute[];
  setup?: (el: LiveSwitch, target: HTMLElement) => void;
}

/** A line of text that the demo updates. */
export function readout(target: HTMLElement): HTMLElement {
  const element = target.ownerDocument.createElement('pre');
  target.append(element);
  return element;
}

/** One button per value; clicking assigns the property on the switch. */
export function setButtons(
  target: HTMLElement,
  element: LiveSwitch,
  property: string,
  values: readonly unknown[],
  after: () => void = () => {},
): void {
  for (const value of values)
    actionButton(
      target,
      `${property}=${typeof value === 'object' ? JSON.stringify(value) : String(value)}`,
      () => {
        element[property] = value;
        after();
      },
    );
}

/** Builds the twelve live examples of one WarSwitch area. */
export function switchAreaExample(
  area: string,
  features: readonly SwitchFeature[],
) {
  return (featureId: string) => {
    const index = Number(featureId.slice(-2)) - 1;
    const f = features[index];
    if (
      !f ||
      featureId !== `SWIT-${area}-F${String(index + 1).padStart(2, '0')}`
    )
      throw new Error(`Unknown switch ${area} feature: ${featureId}`);
    return switchExample(
      {
        featureId,
        title: f.title,
        description: f.text,
        expectedBehavior: f.text,
        controls: [],
        render(target) {
          liveSwitch(target, f.label, f.attrs, (el) => f.setup?.(el, target));
        },
      },
      (frame) => switchSource(frame, f.label, f.attrs),
    );
  };
}
