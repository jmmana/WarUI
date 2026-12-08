import type { WarCardGroup } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';
import { check, choice, defineElementExample } from './element-example.js';

const { example, source } = defineElementExample({
  tag: 'war-card-group',
  names: {
    html: 'war-card-group',
    react: 'WarCardGroup',
    angular: 'war-card-group-angular',
    vue: 'WarCardGroup',
    blazor: 'WarCardGroup',
  },
});

export { check, choice };

type Value = string | boolean | number;

export const number = (
  name: string,
  label: string,
  value: number,
  min = 0,
  max = 100000,
): Control => ({ name, label, type: 'number', default: value, min, max });

export const text = (name: string, label: string, value = ''): Control => ({
  name,
  label,
  type: 'text',
  default: value,
});

export interface DemoCard {
  id: string;
  heading: string;
  body?: string;
  attributes?: Readonly<Record<string, string>>;
}

/** `count` cards named after `prefix`, with the given attributes. */
export function demoCards(
  prefix: string,
  count: number,
  attributes: Readonly<Record<string, string>> = {},
): DemoCard[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${prefix}${index + 1}`,
    heading: `${prefix[0]?.toUpperCase()}${prefix.slice(1)} ${index + 1}`,
    body: `Details of ${prefix} ${index + 1}.`,
    attributes,
  }));
}

export function makeCard(doc: Document, card: DemoCard): HTMLElement {
  const element = doc.createElement('war-card');
  element.id = card.id;
  element.setAttribute('heading', card.heading);
  for (const [name, value] of Object.entries(card.attributes ?? {}))
    element.setAttribute(name, value);
  if (card.body) {
    const body = doc.createElement('p');
    body.slot = 'body';
    body.textContent = card.body;
    element.append(body);
  }
  return element;
}

/** Adds a line of text that demos use to show events and state. */
export function status(target: HTMLElement, initial = ''): HTMLElement {
  const line = target.ownerDocument.createElement('p');
  line.setAttribute('data-status', '');
  line.setAttribute('role', 'status');
  line.textContent = initial;
  target.append(line);
  return line;
}

export function button(
  target: HTMLElement,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const element = target.ownerDocument.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', onClick);
  target.append(element);
  return element;
}

export interface CardGroupExampleConfig {
  featureId: string;
  title: string;
  expectedBehavior: string;
  controls: Control[];
  /** Static attributes of the group. */
  attributes?: Readonly<Record<string, string>>;
  cards?: readonly DemoCard[];
  /** Maps the control values onto the group and wires the demo. */
  apply?: (
    group: WarCardGroup,
    values: Record<string, Value>,
    target: HTMLElement,
  ) => void;
}

/** One live example of WarCardGroup: a group of cards built from attributes and the control values. */
export function cardGroupExample(config: CardGroupExampleConfig): Example {
  const defaults = Object.fromEntries(
    config.controls.map((control) => [control.name, control.default]),
  ) as Record<string, Value>;
  const cards = config.cards ?? demoCards('card', 3);
  return example(
    {
      featureId: config.featureId,
      title: config.title,
      description: config.expectedBehavior,
      expectedBehavior: config.expectedBehavior,
      controls: config.controls,
      render(target, values) {
        const doc = target.ownerDocument;
        const group = doc.createElement('war-card-group') as WarCardGroup;
        for (const [name, value] of Object.entries(config.attributes ?? {}))
          group.setAttribute(name, value);
        group.append(...cards.map((card) => makeCard(doc, card)));
        target.append(group);
        config.apply?.(group, { ...defaults, ...values }, target);
      },
    },
    (frame) =>
      source(
        frame,
        cards
          .slice(0, 2)
          .map(
            (card) =>
              `<war-card id="${card.id}" heading="${card.heading}"></war-card>`,
          )
          .join(''),
        Object.entries({ ...config.attributes, ...defaults }).flatMap(
          ([name, value]) =>
            value === false || value === '' || value === undefined
              ? []
              : [[name, value === true ? true : String(value)] as const],
        ),
      ),
  );
}
