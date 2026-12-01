/** Creates an element with inline styles and optional text for the live examples. */
export function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  style = '',
  text = '',
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (style) element.style.cssText = style;
  if (text) element.textContent = text;
  return element;
}

export function makeButton(label: string, onClick: () => void): HTMLButtonElement {
  const button = make('button', '', label);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

export const panelStyle =
  'background:var(--war-color-surface,#fff);color:var(--war-color-text,inherit);' +
  'border:var(--war-border-width,1px) solid var(--war-color-border,#ccc);border-radius:8px;';