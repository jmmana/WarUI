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

export function slider(
  doc: Document,
  label: string,
  min: number,
  max: number,
  value: number,
  change: (value: number) => void,
  step = 1,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  const text = doc.createElement('output');
  text.textContent = String(value);
  input.addEventListener('input', () => {
    text.textContent = input.value;
    change(Number(input.value));
  });
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input, ' ', text);
  return wrapper;
}

export function choice(
  doc: Document,
  label: string,
  values: readonly string[],
  value: string,
  change: (value: string) => void,
): HTMLLabelElement {
  const select = doc.createElement('select');
  for (const item of values)
    select.append(new Option(item, item, false, item === value));
  select.addEventListener('change', () => change(select.value));
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, select);
  return wrapper;
}

/** Number field; an empty field reports `null`. */
export function numberField(
  doc: Document,
  label: string,
  value: number | null,
  change: (value: number | null) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'number';
  input.value = value === null ? '' : String(value);
  input.addEventListener('input', () =>
    change(input.value === '' ? null : Number(input.value)),
  );
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input);
  return wrapper;
}

export function readout(
  doc: Document,
  label: string,
): { element: HTMLElement; set(text: string): void } {
  const element = doc.createElement('p');
  const value = doc.createElement('output');
  element.append(`${label}: `, value);
  return {
    element,
    set(text) {
      value.textContent = text;
    },
  };
}

/** A box the user can drag to resize; the calendar inside follows it. */
export function resizableBox(
  doc: Document,
  width: number,
  height: number,
): HTMLDivElement {
  const box = doc.createElement('div');
  box.style.cssText = `resize:both;overflow:auto;border:1px dashed currentColor;box-sizing:border-box;inline-size:${width}px;block-size:${height}px;max-inline-size:100%`;
  return box;
}
