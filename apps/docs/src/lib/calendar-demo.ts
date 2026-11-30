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

export function range(
  doc: Document,
  label: string,
  min: number,
  max: number,
  value: number,
  change: (value: number) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.value = String(value);
  const output = doc.createElement('output');
  output.textContent = String(value);
  input.addEventListener('input', () => {
    output.textContent = input.value;
    change(Number(input.value));
  });
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input, ' ', output);
  return wrapper;
}

export function choice(
  doc: Document,
  label: string,
  options: readonly string[],
  value: string,
  change: (value: string) => void,
): HTMLLabelElement {
  const select = doc.createElement('select');
  for (const option of options) {
    const item = doc.createElement('option');
    item.value = option;
    item.textContent = option;
    item.selected = option === value;
    select.append(item);
  }
  select.addEventListener('change', () => change(select.value));
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, select);
  return wrapper;
}

export function textField(
  doc: Document,
  label: string,
  value: string,
  change: (value: string) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'text';
  input.value = value;
  input.addEventListener('input', () => change(input.value));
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