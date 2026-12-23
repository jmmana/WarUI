import { modalText, type ModalTextOptions } from './modal-i18n.js';
import { type ModalOpenOptions, type ModalOutcome, openModal, type ModalAskOptions, askButtons } from './modal-flow-prompts.js';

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

export type ModalFactory = (parameters: Record<string, unknown>) => ModalOpenOptions;

export const named = new Map<string, ModalFactory>();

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

export interface Queued {
  priority: number;
  key: string;
  run: () => Promise<void>;
  promise: Promise<ModalOutcome>;
}

export const queue: Queued[] = [];

export let running = false;

export let runningEntry: Queued | undefined;

/** Executes drain. */
export async function drain(): Promise<void> {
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
