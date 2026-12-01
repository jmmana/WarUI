/** Small DOM helpers shared by the WarCalendar live examples. */

export function action(
  doc: Document,
  label: string,
  run: () => void,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', run);
  return button;
}

export function toggle(
  doc: Document,
  label: string,
  checked: boolean,
  change: (checked: boolean) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => change(input.checked));
  const wrapper = doc.createElement('label');
  wrapper.append(input, ` ${label}`);
  return wrapper;
}

export function select(
  doc: Document,
  label: string,
  options: readonly string[],
  value: string,
  change: (value: string) => void,
): HTMLLabelElement {
  const input = doc.createElement('select');
  for (const option of options) {
    const item = doc.createElement('option');
    item.value = option;
    item.textContent = option;
    input.append(item);
  }
  input.value = value;
  input.addEventListener('change', () => change(input.value));
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input);
  return wrapper;
}

/** A date input; reports a local-midnight Date, or null when cleared. */
export function dateField(
  doc: Document,
  label: string,
  change: (value: Date | null) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'date';
  input.addEventListener('change', () => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.value);
    change(match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null);
  });
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input);
  return wrapper;
}

export function eventLog(doc: Document): {
  element: HTMLOListElement;
  write(message: string): void;
} {
  const element = doc.createElement('ol');
  element.setAttribute('aria-label', 'Event log');
  return {
    element,
    write(message) {
      const item = doc.createElement('li');
      item.textContent = message;
      element.append(item);
      while (element.children.length > 20) element.firstElementChild?.remove();
    },
  };
}