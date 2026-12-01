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

export function slider(
  doc: Document,
  label: string,
  options: { min: number; max: number; step: number; value: number },
  change: (value: number) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'range';
  input.min = String(options.min);
  input.max = String(options.max);
  input.step = String(options.step);
  input.value = String(options.value);
  const output = doc.createElement('output');
  output.textContent = String(options.value);
  input.addEventListener('input', () => {
    output.textContent = input.value;
    change(Number(input.value));
  });
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input, ' ', output);
  return wrapper;
}

export function choice<T extends string>(
  doc: Document,
  label: string,
  options: readonly T[],
  value: T,
  change: (value: T) => void,
): HTMLLabelElement {
  const select = doc.createElement('select');
  for (const option of options) {
    const element = doc.createElement('option');
    element.value = option;
    element.textContent = option;
    select.append(element);
  }
  select.value = value;
  select.addEventListener('change', () => change(select.value as T));
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, select);
  return wrapper;
}

/** A number input; an empty field reports `undefined`. */
export function numberField(
  doc: Document,
  label: string,
  value: number | undefined,
  change: (value: number | undefined) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'number';
  input.min = '0';
  input.value = value === undefined ? '' : String(value);
  input.addEventListener('change', () =>
    change(input.value === '' ? undefined : Number(input.value)),
  );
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