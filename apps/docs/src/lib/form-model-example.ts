/** A live form with buttons and a panel that follows its state, for the form model examples. */
import type { WarForm } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { ACTIONS, formSources } from './form-example.js';

export interface FormDemo {
  fields: string;
  attributes?: Readonly<Record<string, string>>;
  properties?: Partial<WarForm>;
  /** Buttons above the form; `say` announces what was done. */
  actions?: Readonly<Record<string, (form: WarForm, say: (text: string) => void) => unknown>>;
  /** What the panel shows after each change. */
  panel: (form: WarForm) => unknown;
  /** Runs once the form is drawn. */
  setup?: (form: WarForm, say: (text: string) => void) => void;
}

export const field = (id: string, label: string, name: string, extra = ''): string =>
  `<div><label for="${id}">${label}</label><input id="${id}" name="${name}" ${extra} /></div>`;

export const createElement = <K extends keyof HTMLElementTagNameMap>(
  target: HTMLElement,
  tag: K,
  attributes: Readonly<Record<string, string>>,
): HTMLElementTagNameMap[K] => {
  const element = target.ownerDocument.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
};

function createButtons(target: HTMLElement, names: readonly string[]): HTMLButtonElement[] {
  return names.map((name) => {
    const button = createElement(target, 'button', { type: 'button' });
    button.textContent = name;
    return button;
  });
}

/** Puts the war-form, its buttons, a polite status line and the panel in `target`. */
export async function renderFormDemo(target: HTMLElement, demo: FormDemo): Promise<WarForm> {
  await import('@warlockcode/warui/components/form/war-form');
  const element = createElement(target, 'war-form', demo.attributes ?? {});
  Object.assign(element, demo.properties);
  const form = createElement(target, 'form', {});
  form.innerHTML = demo.fields;
  element.append(form);
  // A demo sends nothing: the page must not reload.
  element.addEventListener('war-form-submit', (event) => event.preventDefault());
  const status = createElement(target, 'p', { role: 'status', 'aria-live': 'polite' });
  const panel = createElement(target, 'pre', { 'aria-label': 'Form state' });
  panel.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;font-size:0.8125rem';
  const say = (text: string) => (status.textContent = text);
  const print = () => (panel.textContent = JSON.stringify(demo.panel(element), null, 2));
  const bar = createElement(target, 'div', {});
  bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.5rem;margin-block-end:0.75rem';
  const entries = Object.entries(demo.actions ?? {});
  const buttons = createButtons(target, entries.map(([name]) => name));
  entries.forEach(([, run], index) =>
    buttons[index]!.addEventListener('click', () => {
      void Promise.resolve(run(element, say)).then(print);
    }),
  );
  bar.append(...buttons);
  target.replaceChildren(bar, element, status, panel);
  await element.updateComplete;
  demo.setup?.(element, say);
  // Last, so the panel shows what the demo's own listeners did.
  element.subscribe(print);
  void element.getState().then(print);
  return element;
}

/** The snippets of a demo: the fields and the script that drives them. */
export function demoSources(fields: string, script: string, attributes = ''): Example['sources'] {
  return formSources(attributes, `${fields.trim()}\n${ACTIONS}`, script);
}
