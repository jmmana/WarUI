import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-backdrop',
  names: {
    html: 'war-backdrop',
    react: 'WarBackdrop',
    angular: 'war-backdrop-angular',
    vue: 'WarBackdrop',
    blazor: 'WarBackdrop',
  },
});

export { check, choice };
export const backdropSource = source;
export const backdropExample = example;
export const backdrop = create;

type Attribute = readonly [string, string | true];
type Backdrop = HTMLElement &
  Record<string, unknown> & {
    show(): Promise<boolean>;
    hide(cause?: string): Promise<boolean>;
  };

export interface BackdropDemo {
  stage: HTMLElement;
  backdrop: Backdrop;
  status: HTMLElement;
  button: HTMLButtonElement;
}

/**
 * A bordered stage with some content, a toggle button that sits above the
 * backdrop, the backdrop covering the stage and a status line that reports the
 * four visibility events.
 */
export function backdropDemo(
  target: HTMLElement,
  attributes: readonly Attribute[] = [],
  content = 'Content behind the backdrop',
  wireButton = true,
): BackdropDemo {
  const doc = target.ownerDocument;
  const stage = doc.createElement('div');
  stage.style.cssText =
    'position:relative;min-height:12rem;padding:1rem;border:1px solid currentColor;overflow:hidden';
  const text = doc.createElement('p');
  text.textContent = content;
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = 'Toggle backdrop';
  button.style.cssText = 'position:relative;z-index:2000';
  const status = doc.createElement('output');
  status.setAttribute('role', 'status');
  status.textContent = 'Hidden.';
  status.style.cssText =
    'position:relative;z-index:2000;display:block;margin-block-start:1rem';
  const element = doc.createElement('war-backdrop') as Backdrop;
  for (const [name, value] of attributes)
    element.setAttribute(name, value === true ? '' : value);
  element.container = stage;
  for (const name of ['show', 'shown', 'hide', 'hidden'])
    element.addEventListener(`war-${name}`, (event) => {
      const { cause } = (event as CustomEvent<{ cause: string }>).detail;
      status.textContent = `war-${name} (${cause})`;
    });
  if (wireButton)
    button.addEventListener('click', () => {
      if (element.open) void element.hide();
      else void element.show();
    });
  stage.append(text, button, status, element);
  target.append(stage);
  return { stage, backdrop: element, status, button };
}
