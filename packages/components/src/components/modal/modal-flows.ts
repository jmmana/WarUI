import { modalText, type ModalTextOptions } from './modal-i18n.js';
import {
  WarModalDismissed,
  type WarModal,
  type WarModalButton,
} from './war-modal.js';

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

function askButtons(options: ModalAskOptions): WarModalButton[] {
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
  const rows = options.items.map((item) => {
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

export interface ModalTourStep {
  heading: string;
  text: string;
  /** CSS selector of the element the step points at. */
  target?: string;
}

/** Walks through anchored steps; a finished or skipped tour can be remembered. */
export async function modalTour(
  steps: readonly ModalTourStep[],
  options: {
    persistKey?: string;
    document?: Document;
    text?: ModalTextOptions;
  } = {},
): Promise<'done' | 'skipped' | 'seen'> {
  const key = options.persistKey && `war-modal:${options.persistKey}:tour`;
  const storage = globalThis.localStorage;
  if (key && storage?.getItem(key)) return 'seen';
  let index = 0;
  let outcome: 'done' | 'skipped' = 'done';
  while (index < steps.length) {
    const step = steps[index]!;
    const last = index === steps.length - 1;
    const { value } = await openModal({
      heading: step.heading,
      message: step.text,
      document: options.document,
      buttons: [
        { value: 'skip', label: modalText('skip', {}, options.text) },
        {
          value: 'next',
          label: modalText(last ? 'finish' : 'next', {}, options.text),
          variant: 'primary',
        },
      ],
      props: {
        spotlight: step.target ?? '',
        backdropVariant: step.target ? 'none' : 'dim',
        placement: step.target ? 'bottom' : 'center',
        headerBadge: `${index + 1}/${steps.length}`,
      },
    });
    if (value !== 'next') {
      outcome = 'skipped';
      break;
    }
    index++;
  }
  if (key) storage?.setItem(key, outcome);
  return outcome;
}

export interface ModalConsentGroup {
  id: string;
  label: string;
  description?: string;
}

/** Grouped consent choices. Nothing is preselected. */
export async function modalConsent(
  groups: readonly ModalConsentGroup[],
  options: ModalAskOptions,
): Promise<Record<string, boolean> | null> {
  const doc = options.document ?? document;
  const root = doc.createElement('div');
  const boxes = groups.map((group) => {
    const set = doc.createElement('fieldset');
    const label = doc.createElement('label');
    const box = doc.createElement('input');
    box.type = 'checkbox';
    box.name = group.id;
    label.append(box, ` ${group.label}`);
    set.append(label);
    if (group.description)
      set.append(doc.createElement('br'), group.description);
    root.append(set);
    return box;
  });
  const { value } = await openModal({
    ...options,
    body: root,
    buttons: askButtons(options),
    props: { layout: 'consent', ...options.props },
  });
  if (value === null) return null;
  return Object.fromEntries(
    boxes.map((box) => [box.name, value === 'confirm' && box.checked]),
  );
}

type ModalFactory = (parameters: Record<string, unknown>) => ModalOpenOptions;

const named = new Map<string, ModalFactory>();

/** Registers a modal that can be opened by name. */
export function registerModal(name: string, factory: ModalFactory): void {
  named.set(name, factory);
}

/** Opens a registered modal; unknown names reject. */
export async function openModalByName(
  name: string,
  parameters: Record<string, unknown> = {},
): Promise<ModalOutcome> {
  const factory = named.get(name);
  if (!factory) throw new RangeError(`Unknown modal: ${name}`);
  return openModal(factory(parameters));
}

interface Queued {
  priority: number;
  key: string;
  run: () => Promise<void>;
  promise: Promise<ModalOutcome>;
}

const queue: Queued[] = [];
let running = false;
let runningEntry: Queued | undefined;

async function drain(): Promise<void> {
  if (running) return;
  running = true;
  await Promise.resolve();
  while (queue.length) {
    runningEntry = queue.shift()!;
    await runningEntry.run();
  }
  runningEntry = undefined;
  running = false;
}

/** Shows modals one at a time, higher priority first; equal keys are merged. */
export function queueModal(
  options: ModalOpenOptions,
  { priority = 0, key = '' } = {},
): Promise<ModalOutcome> {
  const same =
    key && [runningEntry, ...queue].find((entry) => entry?.key === key);
  if (same) return same.promise;
  let done!: (outcome: ModalOutcome) => void;
  let failed!: (error: unknown) => void;
  const promise = new Promise<ModalOutcome>((resolve, reject) => {
    done = resolve;
    failed = reject;
  });
  const entry: Queued = {
    priority,
    key,
    promise,
    run: () => openModal(options).then(done, failed),
  };
  const index = queue.findIndex((other) => other.priority < priority);
  queue.splice(index < 0 ? queue.length : index, 0, entry);
  void drain();
  return promise;
}
