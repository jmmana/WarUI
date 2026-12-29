/** Form controls under a line chart example. */

/** A labelled control in one line under the chart. */
function field(target: HTMLElement, text: string, control: HTMLElement): void {
  const label = target.ownerDocument.createElement('label');
  label.style.cssText = 'display:inline-block;margin:0.25rem 0.75rem 0.25rem 0';
  label.append(`${text} `, control);
  target.append(label);
}

/** A select over `values`; the first one is chosen. */
export function select(
  target: HTMLElement,
  text: string,
  values: readonly string[],
  run: (value: string) => void,
): HTMLSelectElement {
  const node = target.ownerDocument.createElement('select');
  for (const value of values) {
    const option = target.ownerDocument.createElement('option');
    option.value = option.textContent = value;
    node.append(option);
  }
  node.addEventListener('change', () => run(node.value));
  field(target, text, node);
  return node;
}

/** An input of one type, reporting each change. */
export function input(
  target: HTMLElement,
  text: string,
  attributes: Record<string, string>,
  run: (node: HTMLInputElement) => void,
): HTMLInputElement {
  const node = target.ownerDocument.createElement('input');
  for (const [name, value] of Object.entries(attributes))
    node.setAttribute(name, value);
  node.addEventListener('input', () => run(node));
  field(target, text, node);
  return node;
}

/** A checkbox that starts as `isOn`. */
export function toggle(
  target: HTMLElement,
  text: string,
  isOn: boolean,
  run: (isOn: boolean) => void,
): HTMLInputElement {
  const node = input(target, text, { type: 'checkbox' }, (box) =>
    run(box.checked),
  );
  node.checked = isOn;
  return node;
}
