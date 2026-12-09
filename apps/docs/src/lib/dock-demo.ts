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

/**
 * Interactive "lab": an editable JSON input, a Run button and a live JSON
 * output. Used by the WarDockManager model examples to exercise the real
 * core functions.
 */
export function lab(
  target: HTMLElement,
  options: {
    input: unknown;
    run: (input: unknown) => unknown;
    runLabel?: string;
  },
): void {
  const doc = target.ownerDocument;
  const area = doc.createElement('textarea');
  area.setAttribute('aria-label', 'Input JSON');
  area.rows = 14;
  area.value = JSON.stringify(options.input, null, 2);
  const out = doc.createElement('pre');
  out.setAttribute('role', 'status');
  out.setAttribute('aria-label', 'Result');
  const error = doc.createElement('p');
  error.setAttribute('role', 'alert');
  error.hidden = true;
  const go = (): void => {
    void (async () => {
      try {
        const result = await options.run(JSON.parse(area.value));
        out.textContent = JSON.stringify(result, null, 2) ?? 'undefined';
        error.hidden = true;
      } catch (cause) {
        error.textContent =
          cause instanceof Error ? cause.message : String(cause);
        error.hidden = false;
      }
    })();
  };
  target.append(area, button(doc, options.runLabel ?? 'Run', go), error, out);
  go();
}
