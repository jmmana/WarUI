import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

export const countries = [
  'Austria',
  'Brazil',
  'Canada',
  'Colombia',
  'Germany',
  'Japan',
  'Mexico',
  'New Zealand',
  'Portugal',
  'São Tomé and Príncipe',
  'South Africa',
  'United States',
];

export interface ListboxExtras<T extends HTMLElement> {
  options?: readonly unknown[];
  setup?: (field: T) => void;
  /** Buttons under the field; the returned value is logged. */
  actions?: readonly (readonly [string, (field: T) => unknown])[];
  /** Wrap the field in a form with submit and reset buttons. */
  form?: boolean;
  /** Extra content under the log, such as a frame. Not used with `form`. */
  after?: (doc: Document) => Node;
}

const EVENTS = [
  'war-change',
  'war-input',
  'war-limit',
  'war-create',
  'war-open',
  'war-close',
  'war-virtual-range',
  'war-tag-remove',
  'war-tag-click',
  'war-clear',
  'war-before-key-action',
  'war-reorder',
];

/** Builds the example factory of one listbox element (autocomplete, multi-select). */
export function defineListboxExample<T extends HTMLElement>(config: {
  tag: string;
  react: string;
}) {
  const { source, example, create } = defineElementExample({
    tag: config.tag,
    names: {
      html: config.tag,
      react: config.react,
      angular: `${config.tag}-angular`,
      vue: config.react,
      blazor: config.react,
    },
  });
  return function listboxExample(
    featureId: string,
    title: string,
    description: string,
    attributes: readonly Attribute[] = [],
    extras: ListboxExtras<T> = {},
  ) {
    const all: readonly Attribute[] = [['label', 'Country'], ...attributes];
    return example(
      {
        featureId,
        title,
        description,
        expectedBehavior: description,
        controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
        render(target, values) {
          if (values.theme === 'light' || values.theme === 'dark')
            target.setAttribute('data-war-theme', values.theme);
          else target.removeAttribute('data-war-theme');
          const doc = target.ownerDocument;
          const field = create(doc, '', all) as T;
          (field as unknown as { options: readonly unknown[] }).options =
            extras.options ?? countries;
          extras.setup?.(field);
          const log = doc.createElement('output');
          log.setAttribute('data-log', '');
          log.style.display = 'block';
          log.style.whiteSpace = 'pre-line';
          const lines: string[] = [];
          log.style.minBlockSize = '16rem';
          const bar = doc.createElement('div');
          for (const [label, run] of extras.actions ?? []) {
            const button = doc.createElement('button');
            button.type = 'button';
            button.textContent = label;
            // Keep focus (and an open list) in the field while the button is used.
            button.addEventListener('mousedown', (event) =>
              event.preventDefault(),
            );
            button.addEventListener('click', () => {
              const show = (result: unknown) => {
                if (result !== undefined)
                  log.textContent = JSON.stringify(result);
              };
              const result = run(field);
              if (result instanceof Promise) void result.then(show);
              else show(result);
            });
            bar.append(button, ' ');
          }
          for (const type of EVENTS)
            field.addEventListener(type, (event) => {
              const line = `${type}: ${JSON.stringify((event as CustomEvent<unknown>).detail)}`;
              lines.push(line);
              log.textContent = lines.slice(-4).join('\n');
            });
          if (!extras.form) {
            const extra = extras.after ? [extras.after(doc)] : [];
            target.replaceChildren(bar, field, log, ...extra);
            return;
          }
          const form = doc.createElement('form');
          form.innerHTML =
            '<button type="submit">Submit</button> <button type="reset">Reset</button>';
          form.prepend(field);
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            log.textContent = `submitted: ${JSON.stringify([...new FormData(form)])}`;
          });
          target.replaceChildren(bar, form, log);
        },
      },
      (frame) => source(frame, '', all),
    );
  };
}

/** Option objects with an id, a name and a secondary line. */
export const people = [
  { id: 'ada', name: 'Ada Lovelace', role: 'Mathematician', team: 'Science' },
  {
    id: 'grace',
    name: 'Grace Hopper',
    role: 'Compiler pioneer',
    team: 'Science',
  },
  { id: 'alan', name: 'Alan Turing', role: 'Logician', team: 'Science' },
  { id: 'frida', name: 'Frida Kahlo', role: 'Painter', team: 'Arts' },
  { id: 'diego', name: 'Diego Rivera', role: 'Muralist', team: 'Arts' },
  { id: 'clara', name: 'Clara Schumann', role: 'Pianist', team: 'Arts' },
  {
    id: 'hedy',
    name: 'Hedy Lamarr',
    role: 'Inventor',
    team: 'Science',
    locked: true,
  },
];

/** Places that differ only by diacritics. */
export const places = [
  'Café del Mar',
  'Cafe Central',
  'Zürich',
  'Zurich',
  'São Paulo',
  'Sao Paulo',
  'Malmö',
  'Köln',
  'Curaçao',
  'Bogotá',
];

export const cities = [
  'New York',
  'New Orleans',
  'Los Angeles',
  'San Francisco',
  'San Diego',
  'Santa Fe',
  'Las Vegas',
  'Salt Lake City',
  'Rio de Janeiro',
  'Mexico City',
];

/** Options with a `kind` field to group by. */
export const produce = [
  { name: 'Apple', kind: 'Fruit' },
  { name: 'Banana', kind: 'Fruit' },
  { name: 'Cherry', kind: 'Fruit' },
  { name: 'Carrot', kind: 'Vegetable' },
  { name: 'Leek', kind: 'Vegetable' },
  { name: 'Spinach', kind: 'Vegetable', locked: true },
  { name: 'Basil', kind: 'Herb' },
  { name: 'Mint', kind: 'Herb' },
];

export const bigList = Array.from(
  { length: 100_000 },
  (_, i) => `Item ${i + 1}`,
);

/** A data source that answers after `delay` ms with the countries that contain the text. */
export function remoteCountries(
  delay: number,
  onCall?: (query: string, signal?: AbortSignal) => void,
) {
  return ({ query, signal }: { query: string; signal?: AbortSignal }) =>
    new Promise<string[]>((resolve) => {
      onCall?.(query, signal);
      setTimeout(
        () =>
          resolve(
            countries.filter((c) =>
              c.toLowerCase().includes(query.toLowerCase()),
            ),
          ),
        delay,
      );
    });
}

/** The inner text input of an autocomplete or multi-select. */
export function innerInput(field: HTMLElement): HTMLInputElement | null {
  return field.shadowRoot?.querySelector('input') ?? null;
}

/** The ARIA state of a field: the input, the list, one option and the live region. */
export function ariaSnapshot(field: HTMLElement) {
  const root = field.shadowRoot;
  const input = root?.querySelector('[part=input]');
  const list = root?.querySelector('[role=listbox]');
  const option = root?.querySelector('[role=option]');
  const attrs = (node: Element | null | undefined, names: string[]) =>
    Object.fromEntries(
      names.map((name) => [name, node?.getAttribute(name) ?? null]),
    );
  return {
    input: attrs(input, [
      'role',
      'aria-label',
      'aria-autocomplete',
      'aria-haspopup',
      'aria-expanded',
      'aria-controls',
      'aria-activedescendant',
      'aria-required',
      'aria-invalid',
    ]),
    listbox: attrs(list, ['role', 'aria-label', 'aria-multiselectable']),
    firstOption: attrs(option, [
      'role',
      'aria-selected',
      'aria-disabled',
      'aria-setsize',
      'aria-posinset',
    ]),
    options: root?.querySelectorAll('[role=option]').length ?? 0,
    status: root?.querySelector('[part=status]')?.textContent?.trim() ?? '',
  };
}
