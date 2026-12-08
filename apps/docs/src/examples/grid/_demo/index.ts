/**
 * Shared surface for every WarGrid docs example. See README.md next to this file
 * for the recipe. The helper turns a headless `createGrid` instance into a real,
 * styled grid with a status bar, a toolbar for the feature's own actions and a
 * state/log panel that shows what the feature produces.
 */
import {
  createGrid,
  type ColumnDef,
  type GridApi,
  type GridOptions,
} from '@warlockcode/warui-core';
import {
  createPeople,
  peopleColumns,
  peopleEditable,
  type Person,
} from './people.js';
import { ensureDemoStyles } from './styles.js';
import {
  mountGridView,
  type DemoEdit,
  type GridView,
  type GridViewOptions,
} from './view.js';

export {
  createPeople,
  peopleColumns,
  peopleEditable,
  type Person,
} from './people.js';
export {
  mountGridView,
  type DemoEdit,
  type DemoSelectionMode,
  type GridView,
  type GridViewOptions,
} from './view.js';
export { ensureDemoStyles } from './styles.js';
export { renderValidatedCell, validatedEditing } from './validation.js';

export interface GridDemoOptions<TRow extends object> extends Omit<
  GridViewOptions<TRow>,
  'label' | 'onEdit'
> {
  /** Properties of the `<war-grid>` element (`grouping`, `rowData`, `columns`...). The element then owns the grid. */
  readonly props?: Readonly<Record<string, unknown>>;
  /** Accessible name of the grid. Defaults to 'People'. */
  readonly label?: string;
  /** Show this existing instance. Omit it and the helper creates one from `data` and `columns`. */
  readonly grid?: GridApi<TRow>;
  /** Rows for the grid the helper creates. Defaults to 500 deterministic people. */
  readonly data?: readonly TRow[];
  /** Columns for the grid the helper creates. Defaults to the people columns. */
  readonly columns?: readonly ColumnDef<TRow>[];
  /** Extra createGrid options (plugins, selection, history, validation, ...). */
  readonly gridOptions?: Partial<GridOptions<TRow>>;
  /** Hide the built-in "Data Length / Last Cell Edited" status bar. */
  readonly hideStatus?: boolean;
  readonly onEdit?: (edit: DemoEdit<TRow>) => void;
}

export interface GridDemoLog {
  readonly element: HTMLElement;
  add(message: string): void;
  clear(): void;
  /** Number of entries. */
  readonly size: number;
}

export interface GridDemo<TRow extends object> {
  /** Outer element of the demo. */
  readonly root: HTMLElement;
  /** The headless grid currently shown. */
  readonly grid: GridApi<TRow>;
  readonly view: GridView<TRow>;
  /** Row for the feature's buttons and inputs, above the table. */
  readonly toolbar: HTMLElement;
  /** Area under the table for state boxes and logs. */
  readonly panel: HTMLElement;
  /** Adds a styled button to the toolbar. */
  button(
    label: string,
    run: () => void,
    options?: { readonly pressed?: boolean; readonly primary?: boolean },
  ): HTMLButtonElement;
  /** Adds a labelled checkbox to the toolbar. */
  toggle(
    label: string,
    checked: boolean,
    onChange: (checked: boolean) => void,
  ): HTMLInputElement;
  /** Adds a labelled select to the toolbar. */
  select(
    label: string,
    choices: readonly (readonly [value: string, text: string])[],
    onChange: (value: string) => void,
    initial?: string,
  ): HTMLSelectElement;
  /** Adds a labelled input to the toolbar (text by default). */
  input(
    label: string,
    attributes: Readonly<Record<string, string>>,
    onInput: (value: string, input: HTMLInputElement) => void,
  ): HTMLInputElement;
  /** Adds a value to the status bar above the table. Not a live region. */
  stat(
    label: string,
    initial?: string,
  ): { set(text: string): void; readonly element: HTMLElement };
  /** Adds a titled box to the panel. */
  box(title: string): HTMLElement;
  /** Adds an <output> (role status) named `label` to a panel box titled `title`. */
  output(label: string, initial?: string, title?: string): HTMLOutputElement;
  /** Adds a <pre> to a panel box, for JSON snapshots. */
  code(title: string, initial?: string): HTMLPreElement;
  /** Adds an event log (role log) to the panel. */
  log(label?: string, title?: string): GridDemoLog;
  /** Shows another grid instance in the same view. */
  setGrid(grid: GridApi<TRow>): void;
  /** Re-reads the grid and the built-in status values. */
  refresh(): void;
  destroy(): void;
}

let sequence = 0;

/** Creates the default people grid: 500 rows, ids from `person.id`, synchronous batching. */
export function createPeopleGrid(
  count = 500,
  options: Partial<GridOptions<Person>> = {},
): GridApi<Person> {
  return createGrid<Person>({
    batching: 'sync',
    getRowId: (row) => String(row.id),
    defaultColDef: { sortable: true },
    ...options,
    rows: options.rows ?? createPeople(count),
    columns: options.columns ?? peopleColumns,
  });
}

/**
 * Mounts a WarGrid demo into the docs stage: status bar ("Data Length",
 * "Last Cell Edited"), toolbar, the grid itself and a state/log panel.
 */
export function mountGridDemo<TRow extends object = Person>(
  target: HTMLElement,
  options: GridDemoOptions<TRow> = {},
): GridDemo<TRow> {
  const doc = target.ownerDocument;
  ensureDemoStyles(doc);
  const id = `wgd${++sequence}`;
  const root = doc.createElement('div');
  root.className = 'wgd';

  const status = doc.createElement('div');
  status.className = 'wgd-status';
  const toolbar = doc.createElement('div');
  toolbar.className = 'wgd-toolbar';
  toolbar.setAttribute('role', 'group');
  toolbar.setAttribute('aria-label', 'Example actions');
  const host = doc.createElement('div');
  const panel = doc.createElement('div');
  panel.className = 'wgd-panel';
  root.append(status, toolbar, host, panel);
  target.append(root);

  const usePeople =
    options.data === undefined &&
    options.columns === undefined &&
    options.props === undefined;
  const ownGrid = options.grid === undefined && options.props === undefined;
  const grid: GridApi<TRow> | undefined = options.props
    ? options.grid
    : (options.grid ??
      createGrid<TRow>({
        batching: 'sync',
        ...(usePeople && {
          getRowId: (row: TRow) => String((row as unknown as Person).id),
          defaultColDef: { sortable: true },
        }),
        ...options.gridOptions,
        rows: options.data ?? (createPeople() as unknown as TRow[]),
        columns:
          options.columns ?? (peopleColumns as unknown as ColumnDef<TRow>[]),
      } as GridOptions<TRow>));

  const stat = (label: string, initial = '') => {
    const item = doc.createElement('span');
    item.className = 'wgd-stat';
    const name = doc.createElement('span');
    name.textContent = `${label}:`;
    const value = doc.createElement('span');
    value.className = 'wgd-value';
    value.textContent = initial;
    item.append(name, value);
    status.append(item);
    return {
      element: item,
      set(text: string) {
        if (value.textContent !== text) value.textContent = text;
      },
    };
  };

  let current = grid as GridApi<TRow>;
  const length = options.hideStatus ? undefined : stat('Data Length');
  let edited: HTMLOutputElement | undefined;
  if (!options.hideStatus) {
    const item = doc.createElement('span');
    item.className = 'wgd-stat';
    const name = doc.createElement('span');
    name.id = `${id}-edited`;
    name.textContent = 'Last Cell Edited:';
    edited = doc.createElement('output');
    edited.setAttribute('aria-labelledby', name.id);
    edited.value = '—';
    item.append(name, edited);
    status.append(item);
  }

  const updateStatus = () => {
    if (!length) return;
    try {
      const live = view.getGrid() ?? current;
      length.set(live.isDisposed() ? '—' : String(live.getRowCount()));
    } catch {
      length.set('—');
    }
  };

  const editable = options.editable ?? (usePeople ? peopleEditable : undefined);
  const view = mountGridView<TRow>(host, grid, {
    ...options,
    label: options.label ?? 'People',
    ...(editable !== undefined && { editable }),
    onEdit(edit) {
      if (edited) {
        const before =
          edit.oldValue === undefined || edit.oldValue === null
            ? ''
            : String(edit.oldValue as string);
        const after =
          edit.newValue === undefined || edit.newValue === null
            ? ''
            : String(edit.newValue as string);
        edited.value = `Row ${edit.rowId}, ${edit.header}: ${before} → ${after}`;
      }
      options.onEdit?.(edit);
    },
  });

  let unsubscribe = grid ? watch(grid) : () => undefined;
  if (!grid) current = view.getGrid() as GridApi<TRow>;
  function watch(instance: GridApi<TRow>) {
    if (instance.isDisposed()) return () => undefined;
    try {
      const stop = instance.subscribe(
        (snapshot) => snapshot.rows,
        () => updateStatus(),
      );
      return stop;
    } catch {
      return () => undefined;
    }
  }
  updateStatus();

  const box = (title: string) => {
    const existing = [...panel.children].find(
      (child) => child instanceof HTMLElement && child.dataset.title === title,
    ) as HTMLElement | undefined;
    if (existing) return existing;
    const section = doc.createElement('div');
    section.className = 'wgd-box';
    section.dataset.title = title;
    section.setAttribute('role', 'group');
    const heading = doc.createElement('h3');
    heading.id = `${id}-box${panel.children.length + 1}`;
    heading.textContent = title;
    section.setAttribute('aria-labelledby', heading.id);
    section.append(heading);
    panel.append(section);
    return section;
  };

  const field = (label: string, control: HTMLElement, after = false) => {
    const wrapper = doc.createElement('label');
    wrapper.className = 'wgd-field';
    if (after) wrapper.append(control, label);
    else wrapper.append(label, control);
    toolbar.append(wrapper);
    return wrapper;
  };

  return {
    root,
    get grid() {
      return view.getGrid() ?? current;
    },
    view,
    toolbar,
    panel,
    button(label, run, settings = {}) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = settings.primary ? 'wgd-btn primary' : 'wgd-btn';
      button.textContent = label;
      if (settings.pressed !== undefined)
        button.setAttribute('aria-pressed', String(settings.pressed));
      button.addEventListener('click', run);
      toolbar.append(button);
      return button;
    },
    toggle(label, checked, onChange) {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      input.addEventListener('input', () => onChange(input.checked));
      field(label, input, true);
      return input;
    },
    select(label, choices, onChange, initial) {
      const select = doc.createElement('select');
      for (const [value, text] of choices) select.add(new Option(text, value));
      if (initial !== undefined) select.value = initial;
      select.addEventListener('change', () => onChange(select.value));
      field(label, select);
      return select;
    },
    input(label, attributes, onInput) {
      const input = doc.createElement('input');
      input.type = 'text';
      for (const [name, value] of Object.entries(attributes))
        input.setAttribute(name, value);
      input.addEventListener('input', () => onInput(input.value, input));
      field(label, input);
      return input;
    },
    stat,
    box,
    output(label, initial = '', title = 'State') {
      const output = doc.createElement('output');
      output.setAttribute('aria-label', label);
      output.value = initial;
      box(title).append(output);
      return output;
    },
    code(title, initial = '') {
      const pre = doc.createElement('pre');
      pre.tabIndex = 0;
      pre.dir = 'ltr';
      pre.setAttribute('aria-label', title);
      pre.textContent = initial;
      box(title).append(pre);
      return pre;
    },
    log(label = 'Event log', title = 'Event log') {
      // role=log sits on a wrapper: an <ol role=log> would orphan its <li> items (axe "listitem").
      const region = doc.createElement('div');
      region.className = 'wgd-log';
      region.setAttribute('role', 'log');
      region.setAttribute('aria-label', label);
      region.tabIndex = 0;
      const list = doc.createElement('ol');
      region.append(list);
      box(title).append(region);
      return {
        element: list,
        add(message: string) {
          const item = doc.createElement('li');
          item.textContent = message;
          list.append(item);
          region.scrollTop = region.scrollHeight;
        },
        clear() {
          list.replaceChildren();
        },
        get size() {
          return list.children.length;
        },
      };
    },
    setGrid(next) {
      unsubscribe();
      current = next;
      view.setGrid(next);
      unsubscribe = watch(next);
      updateStatus();
    },
    refresh() {
      view.refresh();
      updateStatus();
    },
    destroy() {
      unsubscribe();
      view.destroy();
      if (ownGrid && grid && !grid.isDisposed()) grid.dispose();
      root.remove();
    },
  };
}
