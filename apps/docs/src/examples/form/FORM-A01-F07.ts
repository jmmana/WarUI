import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const createButton = (text: string, run: () => void): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.addEventListener('click', run);
  return button;
};

/** Draws one row per item, reusing the row of a key, so focus can follow the item. */
function createRows(form: WarForm, host: Element, say: (text: string) => void): () => void {
  const list = form.fieldArray('lines');
  const rows = new Map<string, HTMLElement>();
  const move = async (key: string, step: number, button: HTMLElement) => {
    const from = list.items.findIndex((item) => item.key === key);
    const to = from + step;
    if (to < 0 || to >= list.items.length) return;
    await list.move(from, to);
    button.focus();
    say(`Item moved to position ${to + 1}`);
  };
  const createRow = (key: string): HTMLElement => {
    const row = document.createElement('div');
    const input = document.createElement('input');
    const up = createButton('Up', () => void move(key, -1, up));
    const down = createButton('Down', () => void move(key, 1, down));
    const remove = createButton('Remove', () =>
      void list.remove(list.items.findIndex((item) => item.key === key)),
    );
    row.append(input, document.createElement('small'), up, down, remove);
    row.style.cssText = 'display:flex;flex-direction:row;flex-wrap:wrap;gap:0.5rem;align-items:center';
    input.style.cssText = 'flex:1 1 12rem;inline-size:auto';
    for (const button of [up, down, remove]) button.style.cssText = 'inline-size:auto';
    rows.set(key, row);
    return row;
  };
  return () => {
    const next = list.items.map(({ key, path, index }) => {
      const row = rows.get(key) ?? createRow(key);
      const [input, label, up, down, remove] = row.children as unknown as HTMLElement[];
      input!.setAttribute('name', `${path}.title`);
      input!.setAttribute('aria-label', `Item ${index + 1}`);
      label!.textContent = ` ${key} `;
      up!.setAttribute('aria-label', `Move item ${index + 1} up`);
      down!.setAttribute('aria-label', `Move item ${index + 1} down`);
      remove!.setAttribute('aria-label', `Remove item ${index + 1}`);
      return row;
    });
    const same = next.length === host.children.length && next.every((row, i) => host.children[i] === row);
    if (!same) host.replaceChildren(...next);
  };
}

const fields = '<div data-lines></div>';

const example: Example = {
  featureId: 'FORM-A01-F07',
  title: 'Array fields with stable keys',
  description:
    'fieldArray(path) appends, prepends, inserts, removes, moves and swaps; each item keeps its key, its touched and dirty state and its messages.',
  expectedBehavior:
    'Operations update the list at once; focus stays on the moved item and its new position is announced.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "const lines = form.fieldArray('lines');\nform.subscribe(() => render(lines.items)); // draw rows by item.key, names `${item.path}.title`\nawait lines.append({ title: '' });\nawait lines.move(0, 1);\nawait lines.swap(0, 2);\nawait lines.remove(1);",
  ),
  async render(target) {
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { lines: [{ title: 'Design' }, { title: 'Build' }, { title: 'Support' }] },
      },
      actions: {
        'Add at end': (form) => form.fieldArray('lines').append({ title: '' }),
        'Add at start': (form) => form.fieldArray('lines').prepend({ title: '' }),
        'Add second': (form) => form.fieldArray('lines').insert(1, { title: '' }),
        'Swap first and last': (form) => {
          const list = form.fieldArray('lines');
          return list.swap(0, list.items.length - 1);
        },
      },
      panel: (form) => ({ values: form.formState.values, dirtyFields: form.dirtyFields }),
      setup: (form, say) => {
        const draw = createRows(form, form.querySelector('[data-lines]')!, say);
        form.subscribe(draw);
        void form.getState().then(draw);
      },
    });
  },
};

export default example;
