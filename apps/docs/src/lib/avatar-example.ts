import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-avatar',
  names: {
    html: 'war-avatar',
    react: 'WarAvatar',
    angular: 'war-avatar-angular',
    vue: 'WarAvatar',
    blazor: 'WarAvatar',
  },
});

export { check, choice };
export const avatarSource = source;
export const avatarExample = example;

/** Creates a `war-avatar` with the given attributes. */
export function avatar(
  doc: Document,
  attributes: readonly Attribute[] = [],
): HTMLElement {
  return create(doc, '', attributes);
}

/** Neutral panel that frames an avatar and its readouts. */
export function panel(doc: Document, ...children: Node[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.alignItems = 'flex-start';
  box.style.gap = 'var(--war-space-sm)';
  box.style.maxInlineSize = '24rem';
  box.style.padding = 'var(--war-space-md)';
  box.style.border =
    'var(--war-border-width) solid var(--war-color-border-subtle)';
  box.style.borderRadius = 'var(--war-radius-md)';
  box.style.background = 'var(--war-color-surface)';
  box.style.color = 'var(--war-color-on-surface)';
  box.append(...children);
  return box;
}

/** Text readout; the returned function replaces its text. */
export function readout(
  doc: Document,
  initial = '',
): { element: HTMLElement; set(text: string): void } {
  const element = doc.createElement('output');
  element.style.fontSize = 'var(--war-font-size-sm)';
  element.style.overflowWrap = 'anywhere';
  element.textContent = initial;
  return {
    element,
    set(text) {
      element.textContent = text;
    },
  };
}

/** Appends lines to a log element, newest last. */
export function log(doc: Document): {
  element: HTMLElement;
  add(text: string): void;
} {
  const element = doc.createElement('ol');
  element.style.margin = '0';
  element.style.paddingInlineStart = 'var(--war-space-lg)';
  element.style.fontSize = 'var(--war-font-size-sm)';
  return {
    element,
    add(text) {
      const item = doc.createElement('li');
      item.textContent = text;
      element.append(item);
    },
  };
}

/** Button that runs `action` when clicked. */
export function actionButton(
  doc: Document,
  label: string,
  action: () => void,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', action);
  return button;
}
