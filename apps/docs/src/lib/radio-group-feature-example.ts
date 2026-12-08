import type { WarRadioGroup, WarRadioGroupOption } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example, Framework } from './examples.js';

const names = {
  html: 'war-radio-group',
  react: 'WarRadioGroup',
  angular: 'war-radio-group-angular',
  vue: 'WarRadioGroup',
  blazor: 'WarRadioGroup',
};
const { source, example, create } = defineElementExample({
  tag: 'war-radio-group',
  names,
});

export const plans: WarRadioGroupOption[] = [
  { value: 'free', label: 'Free', description: 'For one person' },
  { value: 'team', label: 'Team', description: 'Up to ten people' },
  { value: 'business', label: 'Business' },
];

export interface Demo {
  element: WarRadioGroup;
  /** Adds a control button below the group. */
  button(label: string, run: () => unknown): void;
  /** Writes into the status line below the demo. */
  show(value: unknown): void;
  /** Logs the detail of an event of the group. */
  watch(name: string): void;
  /** A second group placed before this one. */
  sibling(id: string, props: Partial<WarRadioGroup>): WarRadioGroup;
}

export interface Feature {
  title: string;
  text: string;
  props?: Partial<WarRadioGroup>;
  setup?(demo: Demo): unknown;
  /** Replaces the generated source of some frameworks. */
  code?: Partial<Record<Framework, string>>;
}

function literal(value: unknown): string {
  if (typeof value === 'function') return value.toString();
  if (Array.isArray(value)) return `[${value.map(literal).join(', ')}]`;
  if (value && typeof value === 'object')
    return `{ ${Object.entries(value)
      .map(([key, entry]) => `${key}: ${literal(entry)}`)
      .join(', ')} }`;
  return JSON.stringify(value) ?? 'undefined';
}

function sources(feature: Feature, frame: Framework): string {
  const attributes: Attribute[] = [['label', 'Plan']];
  const settings = literal({ options: plans, ...feature.props });
  const custom = feature.code?.[frame];
  if (custom) return custom;
  const tag = source(frame, '', attributes);
  if (frame === 'html')
    return `${tag}\n<script type="module">\n  Object.assign(document.querySelector('war-radio-group'), ${settings});\n</script>`;
  if (frame === 'react')
    return `const settings = ${settings};\n<WarRadioGroup label="Plan" {...settings} />`;
  if (frame === 'vue')
    return `const settings = ${settings};\n<WarRadioGroup label="Plan" v-bind="settings" />`;
  return tag;
}

export function radioGroupFeature(
  featureId: string,
  feature: Feature,
): Example {
  return example(
    {
      featureId,
      title: feature.title,
      description: feature.text,
      expectedBehavior: feature.text,
      controls: [],
      async render(target) {
        const doc = target.ownerDocument;
        const element = create(doc, '', [['label', 'Plan']]) as WarRadioGroup;
        Object.assign(element, { options: plans, ...feature.props });
        const bar = doc.createElement('div');
        const status = doc.createElement('pre');
        status.setAttribute('aria-live', 'polite');
        const show = (value: unknown) => {
          status.textContent =
            typeof value === 'string' ? value : JSON.stringify(value, null, 2);
        };
        target.append(element, bar, status);
        await feature.setup?.({
          element,
          show,
          button(label, run) {
            const button = doc.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.addEventListener('click', () => {
              void Promise.resolve(run()).then((result) => {
                if (result !== undefined) show(result);
              });
            });
            bar.append(button);
          },
          watch(name) {
            element.addEventListener(name, (event) => {
              show({ [name]: (event as CustomEvent<unknown>).detail });
            });
          },
          sibling(id, props) {
            const other = create(doc, '', [['label', id]]) as WarRadioGroup;
            other.id = id;
            Object.assign(other, { options: plans, ...props });
            element.before(other);
            return other;
          },
        });
      },
    },
    (frame) => sources(feature, frame),
  );
}
