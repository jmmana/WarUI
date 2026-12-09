import type { WarProgressBar } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-progress-bar',
  names: {
    html: 'war-progress-bar',
    react: 'WarProgressBar',
    angular: 'war-progress-bar-angular',
    vue: 'WarProgressBar',
    blazor: 'WarProgressBar',
  },
});

export type ProgressAction = readonly [
  string,
  (element: WarProgressBar, target: HTMLElement) => void,
];

export interface ProgressFeature {
  title: string;
  text: string;
  /** Attributes; objects and arrays are written as JSON. */
  props?: Readonly<Record<string, string | number | true | object>>;
  actions?: readonly ProgressAction[];
  setup?(element: WarProgressBar, target: HTMLElement): void;
}

/** Button that advances the bar and wraps around at the end. */
export const advance: ProgressAction = [
  'Advance',
  (element) => {
    element.value = element.value >= element.max ? 0 : element.value + 10;
  },
];

export function progressFeatures(
  area: string,
  features: Readonly<Record<string, ProgressFeature>>,
) {
  return (featureId: string): Example => {
    const feature = features[featureId.replace(`PROG-${area}-`, '')];
    if (!feature) throw new Error(`Unknown feature ${featureId}`);
    const attributes: Attribute[] = Object.entries(feature.props ?? {}).map(
      ([name, value]) => [
        name,
        value === true
          ? true
          : typeof value === 'object'
            ? JSON.stringify(value)
            : String(value),
      ],
    );
    return example(
      {
        featureId,
        title: feature.title,
        description: feature.text,
        expectedBehavior: feature.text,
        controls: [],
        render(target) {
          const element = create(
            target.ownerDocument,
            '',
            attributes,
          ) as WarProgressBar;
          target.append(element);
          for (const [label, action] of feature.actions ?? []) {
            const button = target.ownerDocument.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.addEventListener('click', () => action(element, target));
            target.append(button);
          }
          feature.setup?.(element, target);
        },
      },
      (frame) =>
        source(frame, '', attributes).replace(
          /="([[{].*?[\]}])"(?=[ >])/g,
          "='$1'",
        ),
    );
  };
}
