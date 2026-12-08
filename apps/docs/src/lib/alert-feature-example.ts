import type { WarAlert } from '@warlockcode/warui';
import { alertExample } from './alert-example.js';
import type { Attribute } from './element-example.js';
import type { Example } from './examples.js';

export interface Demo {
  alert: WarAlert;
  target: HTMLElement;
  /** Adds a host button under the alert. */
  button(label: string, run: () => void): void;
  /** Appends a line to the live log. */
  log(line: string): void;
  /** Adds another alert to the stage. */
  add(message: string, properties?: Partial<WarAlert>): WarAlert;
  /** Logs the detail of the given `war-*` events. */
  listen(...events: string[]): void;
}

export interface AlertFeature {
  title: string;
  text: string;
  message: string;
  attrs?: readonly Attribute[];
  setup?: (demo: Demo) => void;
}

function demoFor(alert: WarAlert, target: HTMLElement): Demo {
  const doc = target.ownerDocument;
  let output: HTMLElement | undefined;
  const log = (line: string) => {
    output ??= target.appendChild(doc.createElement('pre'));
    output.textContent += `${line}\n`;
  };
  return {
    alert,
    target,
    log,
    button(label, run) {
      const button = target.appendChild(doc.createElement('war-button'));
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', run);
    },
    add(message, properties = {}) {
      const other = doc.createElement('war-alert') as WarAlert;
      other.textContent = message;
      Object.assign(other, properties);
      return target.appendChild(other);
    },
    listen(...events) {
      for (const name of events)
        alert.addEventListener(`war-${name}`, (event) =>
          log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
        );
    },
  };
}

/** Builds the lookup of one area from its twelve features. */
export function alertArea(
  area: string,
  features: readonly AlertFeature[],
): (featureId: string) => Example {
  return (featureId) => {
    const index = Number(featureId.slice(-2)) - 1;
    const feature = features[index];
    if (
      !feature ||
      featureId !== `ALER-${area}-F${String(index + 1).padStart(2, '0')}`
    )
      throw new Error(`Unknown alert feature: ${featureId}`);
    return alertExample({
      featureId,
      title: feature.title,
      description: feature.text,
      expectedBehavior: feature.text,
      controls: [],
      message: feature.message,
      attributes: feature.attrs ?? [],
      configure: (alert, target) => feature.setup?.(demoFor(alert, target)),
    });
  };
}
