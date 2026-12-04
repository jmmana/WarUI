import { defineElementExample, type Attribute } from './element-example.js';
import type { Control } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-rating',
  names: {
    html: 'war-rating',
    react: 'WarRating',
    angular: 'war-rating-angular',
    vue: 'WarRating',
    blazor: 'WarRating',
  },
});

type Values = Readonly<Record<string, string | boolean | number>>;

export interface RatingDemo {
  /** Builds the attributes from the current control values. */
  configure(values: Values): readonly Attribute[];
  /** Properties assigned after creation (arrays, null and so on). */
  props?(values: Values): Readonly<Record<string, unknown>>;
  /** Extra output below the element; receives the element and a log writer. */
  wire?(
    element: HTMLElement,
    out: (text: string) => void,
    values: Values,
  ): void;
}

/** Adds a bar below the rating with one button per entry. */
export function ratingButtons(
  element: HTMLElement,
  entries: readonly (readonly [string, () => void])[],
): void {
  const doc = element.ownerDocument;
  const bar = doc.createElement('div');
  for (const [text, run] of entries) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', run);
    bar.append(button);
  }
  element.parentElement?.append(bar);
}

/** Appends one button per entry below the demo element. */
export function addButtons(
  element: HTMLElement,
  entries: readonly (readonly [string, () => void])[],
): void {
  const doc = element.ownerDocument;
  const bar = doc.createElement('div');
  for (const [text, run] of entries) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', run);
    bar.append(button);
  }
  element.parentElement?.append(bar);
}

export function ratingExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  controls: readonly Control[],
  defaults: readonly Attribute[],
  demo: RatingDemo,
) {
  return example(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls,
      render(target, values) {
        const doc = target.ownerDocument;
        const element = create(doc, '', demo.configure(values));
        Object.assign(element, demo.props?.(values) ?? {});
        const output = doc.createElement('output');
        output.style.display = 'block';
        const out = (text: string) => {
          output.textContent = text;
        };
        element.addEventListener('war-change', (event) =>
          out(JSON.stringify((event as CustomEvent).detail)),
        );
        target.append(element, output);
        demo.wire?.(element, out, values);
      },
    },
    (frame) => source(frame, '', defaults),
  );
}
