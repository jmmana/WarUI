/** The method console of DATA-A14-F07: pick a method, fill it, run it. */
import emits from './emits.js';
import {
  callMethod,
  EVENTS,
  getFields,
  METHODS,
  printValue,
  NEEDS_ELEMENT,
  QUEUED,
  type Method,
} from './run.js';
import type { Field } from './args.js';

const SENDS = new Map(
  emits
    .trim()
    .split('\n')
    .map((line) => line.split('|') as [string, string]),
);

function add<Tag extends keyof HTMLElementTagNameMap>(
  parent: Element,
  tag: Tag,
  text?: string,
): HTMLElementTagNameMap[Tag] {
  const node = parent.appendChild(parent.ownerDocument.createElement(tag));
  if (text !== undefined) node.textContent = text;
  return node;
}

function addField(form: Element, field: Field): () => string {
  const label = add(form, 'label', `${field.param.name} `);
  label.style.display = 'block';
  if (field.input === 'sample') {
    add(label, 'span', `: a sample ${field.param.type} is passed`);
    return () => '';
  }
  if (field.input === 'select') {
    const select = add(label, 'select');
    for (const option of field.options!) add(select, 'option', option);
    return () => select.value;
  }
  const input = add(label, field.input === 'json' ? 'textarea' : 'input');
  if (field.input === 'checkbox') {
    const box = input as HTMLInputElement;
    box.type = 'checkbox';
    return () => String(box.checked);
  }
  input.value = field.start;
  if (!field.param.optional) input.required = true;
  return () => input.value;
}

/** What a method is, in one paragraph. */
function describe(method: Method): string {
  const sends = SENDS.get(method.name);
  let before = 'It can be called before the element is connected.';
  if (QUEUED.includes(method.name))
    before = 'Before the element is connected it waits.';
  if (NEEDS_ELEMENT.includes(method.name))
    before = 'Call it once the element is connected: before that it fails.';
  return `${method.description} Returns ${method.returns}. ${
    sends
      ? `Sends ${sends.replace(/(\S+)/g, 'war-$1').replace(/ /g, ', ')}.`
      : 'Sends no event.'
  } ${before}`;
}

export function renderConsole(
  target: Element,
  element: HTMLElement,
  showValue: boolean,
): void {
  const box = add(target, 'fieldset');
  add(box, 'legend', 'Method console');
  const chooser = add(box, 'label', 'Method ');
  const select = add(chooser, 'select');
  for (const method of METHODS) add(select, 'option', method.name);
  select.value = 'scrollToIndex';
  const about = add(box, 'p');
  const form = add(box, 'form');
  form.noValidate = true;
  const result = add(box, 'p');
  result.setAttribute('role', 'status');
  const log = add(box, 'ol');
  log.setAttribute('aria-label', 'Events sent');
  for (const name of EVENTS)
    element.addEventListener(name, (event) => {
      const detail = printValue((event as CustomEvent).detail).slice(0, 200);
      add(log, 'li', `${name} ${detail}`);
      while (log.childElementCount > 20) log.firstElementChild!.remove();
    });

  const draw = () => {
    const method = METHODS.find((one) => one.name === select.value)!;
    about.textContent = describe(method);
    form.replaceChildren();
    result.textContent = '';
    const reads = getFields(method).map((field) => addField(form, field));
    add(form, 'button', 'Run').type = 'submit';
    form.onsubmit = async (event) => {
      event.preventDefault();
      log.replaceChildren();
      const outcome = callMethod(
        element,
        method,
        reads.map((read) => read()),
      );
      if ('refused' in outcome) {
        result.textContent = `Not run: ${outcome.refused}`;
        return;
      }
      if ('threw' in outcome) {
        result.textContent = outcome.threw;
        return;
      }
      result.textContent = 'Running';
      try {
        const value = await outcome.value;
        result.textContent = showValue
          ? `Returned ${printValue(value)}`
          : 'Done';
      } catch (error) {
        result.textContent = `Rejected: ${String(error)}`;
      }
    };
  };
  select.addEventListener('change', draw);
  draw();
}
