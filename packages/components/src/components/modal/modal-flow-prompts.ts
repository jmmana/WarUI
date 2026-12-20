import { modalText, type ModalTextOptions } from './modal-i18n.js';
import { WarModalDismissed, type WarModal, type WarModalButton } from './war-modal.js';

export interface ModalOpenOptions {
  heading: string;
  message?: string;
  /** Extra body content. */
  body?: Node;
  buttons?: WarModalButton[];
  props?: Partial<WarModal>;
  document?: Document;
  text?: ModalTextOptions;
}

export interface ModalOutcome {
  /** Value of the action; `null` when the dialog was dismissed. */
  value: string | null;
  modal: WarModal;
}

/** Creates a modal, waits until it closes and removes it. */
export async function openModal(
  options: ModalOpenOptions,
): Promise<ModalOutcome> {
  const doc = options.document ?? document;
  const modal = doc.createElement('war-modal');
  Object.assign(
    modal,
    { heading: options.heading, buttons: options.buttons ?? [] },
    options.props,
  );
  if (options.message) {
    const paragraph = doc.createElement('p');
    paragraph.textContent = options.message;
    modal.append(paragraph);
  }
  if (options.body) modal.append(options.body);
  doc.body.append(modal);
  await modal.updateComplete;
  try {
    return { value: await modal.result(), modal };
  } catch (error) {
    if (!(error instanceof WarModalDismissed)) throw error;
    return { value: null, modal };
  } finally {
    await modal.updateComplete;
    modal.remove();
  }
}

export interface ModalAskOptions extends Omit<ModalOpenOptions, 'buttons'> {
  confirmLabel?: string;
  cancelLabel?: string;
  /** Mark the confirmation as destructive. */
  destructive?: boolean;
}

/** Executes askButtons. */
export function askButtons(options: ModalAskOptions): WarModalButton[] {
  return [
    {
      value: 'cancel',
      label: options.cancelLabel ?? modalText('cancel', {}, options.text),
    },
    {
      value: 'confirm',
      label: options.confirmLabel ?? modalText('confirm', {}, options.text),
      variant: options.destructive ? 'danger' : 'primary',
    },
  ];
}

/** Message with a single acknowledgement button. */
export async function modalAlert(options: ModalAskOptions): Promise<void> {
  await openModal({
    ...options,
    props: { kind: 'alertdialog', ...options.props },
    buttons: [
      {
        value: 'ok',
        label: options.confirmLabel ?? modalText('ok', {}, options.text),
        variant: 'primary',
      },
    ],
  });
}

/** Yes or no question; dismissal counts as no. */
export async function modalConfirm(options: ModalAskOptions): Promise<boolean> {
  const { value } = await openModal({
    ...options,
    buttons: askButtons(options),
    props: {
      kind: 'alertdialog',
      defaultAction: options.destructive ? 'cancel' : 'confirm',
      ...options.props,
    },
  });
  return value === 'confirm';
}

export interface ModalPromptOptions extends ModalAskOptions {
  label?: string;
  initial?: string;
  /** Returns an error message, or an empty string when the value is valid. */
  validate?: (value: string) => string;
}

/** Asks for one value; resolves `null` on cancel. */
export async function modalPrompt(
  options: ModalPromptOptions,
): Promise<string | null> {
  const doc = options.document ?? document;
  const label = doc.createElement('label');
  label.textContent = `${options.label ?? options.heading} `;
  const input = doc.createElement('input');
  input.value = options.initial ?? '';
  const problem = doc.createElement('div');
  problem.setAttribute('role', 'alert');
  label.append(input, problem);
  input.addEventListener('input', () => {
    problem.textContent = '';
  });
  const { value } = await openModal({
    ...options,
    body: label,
    buttons: askButtons(options),
    props: {
      defaultAction: 'confirm',
      onConfirm: (action) => {
        if (action !== 'confirm') return;
        problem.textContent = options.validate?.(input.value) ?? '';
        if (problem.textContent) {
          input.focus();
          return false;
        }
        return;
      },
      ...options.props,
    },
  });
  return value === 'confirm' ? input.value : null;
}

export interface ModalPickOptions extends ModalAskOptions {
  items: readonly string[];
  multiple?: boolean;
  searchLabel?: string;
  /** Rows shown at once for large lists; search reaches all of them. */
  maxRows?: number;
}

/** Creates selectable checkbox or radio rows for modalPick. */
function createPickRows(doc: Document, options: ModalPickOptions, chosen: Set<string>, summary: HTMLOutputElement): HTMLLabelElement[] {
  return options.items.map((item) => {
    const row = doc.createElement('label');
    row.style.display = 'block';
    const box = doc.createElement('input');
    box.type = options.multiple ? 'checkbox' : 'radio';
    box.name = 'war-modal-pick';
    box.value = item;
    box.addEventListener('change', () => {
      if (!options.multiple) chosen.clear();
      if (box.checked) chosen.add(item);
      else chosen.delete(item);
      summary.textContent = [...chosen].join(', ');
    });
    row.append(box, ` ${item}`);
    return row;
  });
}

/** Searchable selection list; resolves the chosen items or `null`. */
export async function modalPick(
  options: ModalPickOptions,
): Promise<string[] | null> {
  const doc = options.document ?? document;
  const root = doc.createElement('div');
  const search = doc.createElement('input');
  search.type = 'search';
  search.setAttribute('aria-label', options.searchLabel ?? 'Search');
  const summary = doc.createElement('output');
  const chosen = new Set<string>();
  const rows = createPickRows(doc, options, chosen, summary);
  const limit = options.maxRows ?? 200;
  const count = doc.createElement('div');
  const filter = () => {
    const needle = search.value.toLocaleLowerCase();
    let matches = 0;
    for (const row of rows) {
      const hit = Boolean(
        row.textContent?.toLocaleLowerCase().includes(needle),
      );
      if (hit) matches++;
      row.hidden = !hit || matches > limit;
    }
    // A shortened list is always marked as such.
    count.textContent = matches > limit ? `${limit} / ${matches}` : '';
  };
  search.addEventListener('input', filter);
  filter();
  root.append(search, ...rows, count, summary);
  const { value } = await openModal({
    ...options,
    body: root,
    buttons: askButtons(options),
  });
  return value === 'confirm' ? [...chosen] : null;
}
