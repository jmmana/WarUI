import {
  attachPopupEditing,
  createChoiceEditor,
  createInputEditor,
  type EditChange,
  type EditField,
  type EditRow,
  type PopupEditingOptions,
  type WarGridElement,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemoOptions } from './index.js';
import { createPeople } from './people.js';

export type {
  EditField,
  EditorHandle,
  EditorKind,
  EditRow,
} from '@warlockcode/warui-core';
export { createInputEditor as inputEditor, createChoiceEditor as choiceEditor };

const defaultFields: readonly EditField[] = [
  { field: 'name', header: 'Name', width: 180 },
  { field: 'company', header: 'Company', width: 170 },
  {
    field: 'age',
    header: 'Age',
    width: 90,
    editor: createInputEditor({ type: 'number' }, (t) => ({
      ok: true,
      value: Number(t),
    })),
  },
  { field: 'gender', header: 'Gender', width: 110 },
  { field: 'email', header: 'Email', width: 260 },
];

export const editRows = (count = 60): EditRow[] =>
  createPeople(count).map((p) => ({ ...p, id: String(p.id) }));

export interface EditDemoOptions {
  readonly rows?: readonly EditRow[];
  readonly fields?: readonly EditField[];
  readonly store?: Omit<EditStoreOptions<EditRow>, 'rows' | 'onChange'>;
  readonly triggers?: () => readonly EditTrigger[];
  readonly enter?: () => 'down' | 'right' | 'none';
  readonly keepEditing?: () => boolean;
  readonly cellClass?: (
    row: EditRow,
    field: string,
    store: EditStore<EditRow>,
  ) => string | undefined;
  readonly view?: Partial<GridDemoOptions<EditRow>>;
  /** Replaces the default store write. Return an error message to keep the editor open. */
  readonly commit?: (
    id: string,
    field: string,
    value: unknown,
  ) => string | undefined;
}

export interface EditDemoOptions extends Omit<
  PopupEditingOptions,
  'rows' | 'fields' | 'onCommit'
> {
  readonly rows?: readonly EditRow[];
  readonly fields?: readonly EditField[];
  readonly view?: Partial<GridDemoOptions<EditRow>>;
}

/** A real grid with `attachPopupEditing`: popup editors anchored to the cell. */
export function mountEditDemo(
  target: HTMLElement,
  options: EditDemoOptions = {},
) {
  const { rows, fields, view, ...editing } = options;
  const demo = mountGridDemo<EditRow>(target, {
    label: 'People',
    selection: 'none',
    height: 320,
    ...view,
    props: {},
  });
  const element = demo.view.element.closest(
    'war-grid',
  ) as WarGridElement<EditRow>;
  const log = demo.log('Edit event log', 'Events');
  const binding = attachPopupEditing(element, {
    ...editing,
    rows: rows ?? editRows(),
    fields: fields ?? defaultFields,
    onCommit: (c) =>
      log.add(
        `${c.field} row ${c.id}: ${String(c.oldValue)} → ${String(c.newValue)}`,
      ),
  });
  return Object.assign(binding, {
    demo,
    log,
    gridEl: binding.gridElement,
  });
}

export type EditDemo = ReturnType<typeof mountEditDemo>;
export type { EditChange };
