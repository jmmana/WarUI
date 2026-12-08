/** Appends a button to the demo stage. */
export function demoButton(
  stage: HTMLElement,
  label: string,
  run: (event: Event) => void,
): HTMLButtonElement {
  const button = stage.ownerDocument.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', run);
  stage.append(button);
  return button;
}

/** Writes the given events of the dialog into the status line. */
export function demoEvents(
  target: EventTarget,
  status: HTMLOutputElement,
  ...names: string[]
): void {
  const seen: string[] = [];
  for (const name of names)
    target.addEventListener(name, () => {
      seen.push(name);
      status.value = seen.slice(-4).join(' → ');
    });
}

/** Appends an element with text content. */
export function demoElement<K extends keyof HTMLElementTagNameMap>(
  parent: Element,
  tag: K,
  text = '',
  attributes: Record<string, string> = {},
): HTMLElementTagNameMap[K] {
  const element = parent.ownerDocument.createElement(tag);
  element.textContent = text;
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  parent.append(element);
  return element;
}

export const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
