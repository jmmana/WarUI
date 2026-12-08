/** Small DOM helpers shared by the WarDockManager live examples. */

export function button(
  doc: Document,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const el = doc.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', onClick);
  return el;
}

export function toggle(
  doc: Document,
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
): HTMLLabelElement {
  const wrapper = doc.createElement('label');
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  wrapper.append(input, ` ${label}`);
  return wrapper;
}

export function select(
  doc: Document,
  label: string,
  options: readonly { value: string; label: string }[],
  onChange: (value: string) => void,
): HTMLLabelElement {
  const wrapper = doc.createElement('label');
  const el = doc.createElement('select');
  for (const option of options) {
    const item = doc.createElement('option');
    item.value = option.value;
    item.textContent = option.label;
    el.append(item);
  }
  el.addEventListener('change', () => onChange(el.value));
  wrapper.append(`${label} `, el);
  return wrapper;
}
