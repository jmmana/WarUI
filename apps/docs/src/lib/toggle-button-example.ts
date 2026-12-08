import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-toggle-button',
  names: {
    html: 'war-toggle-button',
    react: 'WarToggleButton',
    angular: 'war-toggle-button-angular',
    vue: 'WarToggleButton',
    blazor: 'WarToggleButton',
  },
});

export { check, choice };
export const toggleButtonSource = source;
export const toggleButtonExample = example;
export const toggleButton = create;

const group = defineElementExample({
  tag: 'war-toggle-group',
  names: {
    html: 'war-toggle-group',
    react: 'WarToggleGroup',
    angular: 'war-toggle-group-angular',
    vue: 'WarToggleGroup',
    blazor: 'WarToggleGroup',
  },
});
const buttonTag = {
  html: 'war-toggle-button',
  react: 'WarToggleButton',
  angular: 'war-toggle-button-angular',
  vue: 'WarToggleButton',
  blazor: 'WarToggleButton',
} as const;
const DEFAULT_LABELS = ['Left', 'Center', 'Right'] as const;

export const toggleGroupExample = group.example;

/** Framework source of a toggle group holding one button per label. */
export function toggleGroupSource(
  frame: keyof typeof buttonTag,
  attributes: readonly (readonly [string, string | true])[] = [],
  labels: readonly string[] = DEFAULT_LABELS,
): string {
  const tag = buttonTag[frame];
  return group.source(
    frame,
    labels
      .map((l) => `<${tag} value="${l.toLowerCase()}">${l}</${tag}>`)
      .join(''),
    attributes,
  );
}

/** A live `war-toggle-group` with one `war-toggle-button` per label. */
export function toggleGroup(
  doc: Document,
  attributes: readonly (readonly [string, string | true])[] = [],
  labels: readonly string[] = DEFAULT_LABELS,
): HTMLElement {
  const el = group.create(doc, '', attributes);
  for (const label of labels) {
    const b = create(doc, label, [['value', label.toLowerCase()]]);
    el.append(b);
  }
  return el;
}
