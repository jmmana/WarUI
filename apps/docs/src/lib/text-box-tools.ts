import type { WarTextBox } from '@warlockcode/warui-components';

/** Helpers shared by the interactive TextBox examples. */
export function demoTools(element: HTMLElement) {
  const field = element as WarTextBox;
  const doc = field.ownerDocument;
  const log = doc.createElement('output');
  log.style.display = 'block';
  log.dataset['log'] = '';
  field.after(log);
  const show = (text: unknown) => {
    log.textContent = typeof text === 'string' ? text : JSON.stringify(text);
  };
  return {
    field,
    doc,
    show,
    button(label: string, run: () => unknown) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => {
        const result = run();
        if (result !== undefined) show(result);
      });
      log.before(button);
      return button;
    },
    on(name: string, describe?: (detail: unknown) => unknown) {
      field.addEventListener(name, (event) => {
        const detail = (event as CustomEvent<unknown>).detail;
        show(describe ? describe(detail) : { [name]: detail });
      });
    },
  };
}
