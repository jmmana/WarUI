import type { Control, Example } from './examples.js';
import { check, choice, defineElementExample } from './element-example.js';

const { source, example } = defineElementExample({
  tag: 'war-card',
  names: {
    html: 'war-card',
    react: 'WarCard',
    angular: 'war-card-angular',
    vue: 'WarCard',
    blazor: 'WarCard',
  },
});

export { check, choice };
export const cardSource = source;

/** Placeholder image used by the media examples (inline SVG, no network). */
export const PICTURE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='180'><rect width='320' height='180' fill='%23889'/></svg>";

type Value = string | boolean | number | undefined;

export interface CardExampleConfig {
  featureId: string;
  title: string;
  expectedBehavior: string;
  controls: Control[];
  /** Static attributes of the card. */
  attributes?: Readonly<Record<string, string>>;
  /** Light DOM markup of the card. */
  markup?: string;
  /** Attributes shown in the framework sources instead of the control defaults (for controls that are not attributes, such as tokens). */
  sourceAttributes?: Readonly<Record<string, string>>;
  /** Maps control values to attributes; boolean true sets an empty attribute, false/'' removes it. */
  apply?: (card: HTMLElement, values: Record<string, Value>) => void;
  /** Builds a group of cards instead of one; the source shows a single card of the group. */
  group?: (card: HTMLElement, values: Record<string, Value>) => HTMLElement;
}

/** One live example of WarCard: a card built from attributes, markup and the control values. */
export function cardExample(config: CardExampleConfig): Example {
  const defaults = Object.fromEntries(
    config.controls.map((control) => [control.name, control.default]),
  ) as Record<string, Value>;
  const fill = (card: HTMLElement, values: Record<string, Value>): void => {
    for (const [name, value] of Object.entries(values)) {
      if (value === true) card.setAttribute(name, '');
      else if (value === false || value === '' || value === undefined)
        card.removeAttribute(name);
      else card.setAttribute(name, String(value));
    }
  };
  return example(
    {
      featureId: config.featureId,
      title: config.title,
      description: config.expectedBehavior,
      expectedBehavior: config.expectedBehavior,
      controls: config.controls,
      render(target, values) {
        const card = target.ownerDocument.createElement('war-card');
        for (const [key, value] of Object.entries(config.attributes ?? {}))
          card.setAttribute(key, value);
        const template = target.ownerDocument.createElement('template');
        template.innerHTML = config.markup ?? '';
        card.append(template.content);
        const current = { ...defaults, ...values };
        if (config.apply) config.apply(card, current);
        else fill(card, current);
        target.append(config.group ? config.group(card, current) : card);
      },
    },
    (frame) =>
      source(
        frame,
        config.markup ?? '',
        Object.entries(
          config.sourceAttributes ?? { ...config.attributes, ...defaults },
        ).flatMap(([name, value]) =>
          value === false || value === '' || value === undefined
            ? []
            : [[name, value === true ? true : String(value)] as const],
        ),
      ),
  );
}
