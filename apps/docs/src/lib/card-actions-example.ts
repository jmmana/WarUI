import type { Control } from './examples.js';
import { cardExample, check, choice } from './card-example.js';

export { check, choice };

type Value = string | boolean | number | undefined;
type Values = Record<string, Value>;

export interface CardActionsExampleConfig {
  featureId: string;
  title: string;
  expectedBehavior: string;
  controls: Control[];
  attributes?: Readonly<Record<string, string>>;
  /** Names of controls that are card attributes; the others only feed `props`. */
  attrs?: readonly string[];
  /** Properties set on the card (actions, loading ids, ...) from the control values. */
  props: (values: Values) => Record<string, unknown>;
  /** Events written to the status line. */
  events?: readonly string[];
  markup?: string;
  /** Extra wiring, for example running a task from `war-action`. */
  setup?: (card: HTMLElement, values: Values) => void;
}

/** A WarCard example whose actions are declared as properties and whose events print to a status line. */
export function cardActionsExample(config: CardActionsExampleConfig) {
  return cardExample({
    featureId: config.featureId,
    title: config.title,
    expectedBehavior: config.expectedBehavior,
    controls: config.controls,
    attributes: { heading: 'Wireless headphones', ...config.attributes },
    markup:
      config.markup ??
      '<p slot="body">Over-ear, 30 hours of battery.</p><p slot="footer" data-status>Waiting for an action.</p>',
    apply(card, values) {
      for (const name of config.attrs ?? []) {
        const value = values[name];
        if (value === true) card.setAttribute(name, '');
        else if (value === false || value === '' || value === undefined)
          card.removeAttribute(name);
        else card.setAttribute(name, String(value));
      }
      Object.assign(card, config.props(values));
      config.setup?.(card, values);
      const status = card.querySelector('[data-status]');
      for (const name of config.events ?? ['war-action'])
        card.addEventListener(name, (event) => {
          const detail = (event as CustomEvent).detail as Record<
            string,
            unknown
          >;
          if (status)
            status.textContent = `${name}: ${JSON.stringify(detail, (key, v) => (typeof v === 'function' ? undefined : v))}`;
        });
    },
  });
}
