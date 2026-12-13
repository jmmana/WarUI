import type { WarComboBox } from '@warlockcode/warui';
import {
  bindComboBox,
  createWarComboBox,
  createWarComboBoxSignals,
  type ComboElement,
  type CreateSignal,
} from '@warlockcode/warui';
import {
  warComboBoxExample,
  type ComboBoxExtras,
} from './combo-box-example.js';
import type { Control } from './examples.js';

export type Snippets = Readonly<Record<string, string>>;

/** A framework integration example: real element behaviour on the page, the adapter source in a pane. */
export function frameworkExample(
  featureId: string,
  title: string,
  description: string,
  snippets: Snippets,
  extras: ComboBoxExtras = {},
  attrs: readonly (readonly [string, string | true])[] = [],
) {
  const names = Object.keys(snippets);
  const framework: Control = {
    name: 'framework',
    label: 'Framework source',
    type: 'select',
    default: names[0]!,
    options: names.map((value) => ({ value, label: value })),
  };
  return warComboBoxExample(featureId, title, description, attrs, {
    ...extras,
    controls: [framework, ...(extras.controls ?? [])],
    panel: (doc, box, log) => {
      const wrap = doc.createElement('div');
      const pre = doc.createElement('pre');
      pre.setAttribute('data-source', '');
      pre.textContent = snippets[names[0]!] ?? '';
      pre.tabIndex = 0;
      pre.setAttribute('aria-label', 'Adapter source');
      const pick = doc.createElement('select');
      pick.setAttribute('aria-label', 'Framework source');
      for (const n of names) {
        const o = doc.createElement('option');
        o.value = n;
        o.textContent = n;
        pick.append(o);
      }
      pick.addEventListener('change', () => {
        pre.textContent = snippets[pick.value] ?? '';
      });
      wrap.append(pick, pre);
      const more = extras.panel?.(doc, box, log);
      if (more) wrap.append(more);
      return wrap;
    },
  });
}

/** A combo box bound through the Svelte action; the log shows what the adapter reports. */
export function svelteBinding(box: WarComboBox, log: (line: string) => void) {
  return bindComboBox(box as unknown as ComboElement, {
    onValueChange: (v) => log(`bind:value = ${v}`),
    onInputValueChange: (v) => log(`bind:inputValue = ${v}`),
    onOpenChange: (o) => log(`bind:open = ${o}`),
    onActiveOptionChange: (id) => log(`activeOption = ${id ?? 'none'}`),
  });
}

/** A tiny signal implementation, enough to show which readers re-run. */
export function demoSignals(box: WarComboBox, onWrite: (name: string) => void) {
  let n = 0;
  const create: CreateSignal = <T>(initial: T) => {
    let v = initial;
    const name =
      ['value', 'inputValue', 'open', 'activeOption'][n++] ?? 'signal';
    return [
      () => v,
      (next: T) => {
        if (Object.is(v, next)) return;
        v = next;
        onWrite(name);
      },
    ];
  };
  return createWarComboBoxSignals(box as unknown as ComboElement, create);
}

/** The headless core rendered by hand as plain DOM, with an ARIA attribute inspector. */
export function headlessDemo(
  doc: Document,
  options: readonly string[],
  fault: { skipOptionProps: boolean; userKeyHandler: boolean },
): HTMLElement {
  const wrap = doc.createElement('div');
  const input = doc.createElement('input');
  const list = doc.createElement('ul');
  const inspector = doc.createElement('pre');
  inspector.setAttribute('data-aria', '');
  const core = createWarComboBox({
    id: 'headless',
    options: options.map((label) => ({ value: label, label })),
    onStateChange: () => draw(),
  });
  const set = (el: Element, props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) {
      if (typeof v === 'function' || v === undefined || k === 'value') continue;
      if (typeof v === 'boolean' && k.startsWith('data-')) {
        el.toggleAttribute(k, v);
        continue;
      }
      el.setAttribute(k, String(v));
    }
  };
  input.addEventListener('input', () =>
    core.getInputProps().onInput({ target: { value: input.value } }),
  );
  input.addEventListener('keydown', (e) => {
    const user = fault.userKeyHandler
      ? { onKeyDown: () => wrap.setAttribute('data-user-key', e.key) }
      : {};
    core.getInputProps(user).onKeyDown(e);
  });
  function draw() {
    const props = core.getInputProps();
    set(input, props);
    input.value = props.value;
    set(list, core.getListboxProps());
    list.hidden = !core.state.open;
    list.replaceChildren(
      ...core.state.visible.map((o, i) => {
        const li = doc.createElement('li');
        li.textContent = o.label;
        if (!fault.skipOptionProps) {
          set(li, core.getOptionProps(i));
          li.onclick = () => core.getOptionProps(i).onClick();
        }
        return li;
      }),
    );
    inspector.textContent = [
      `input: ${JSON.stringify({ expanded: props['aria-expanded'], active: props['aria-activedescendant'] ?? null })}`,
      `options with role: ${list.querySelectorAll('[role=option]').length} of ${list.children.length}`,
    ].join('\n');
  }
  draw();
  wrap.append(input, list, inspector);
  return wrap;
}
