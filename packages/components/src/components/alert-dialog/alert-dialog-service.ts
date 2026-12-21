import './full.js';
import {
  WarAlertDialog,
  type WarAlertDialogResult,
} from './war-alert-dialog.js';

export type WarAlertDialogOptions = Partial<WarAlertDialog> & {
  /** `fifo` waits its turn, `stack` opens on top. */
  queueMode?: 'fifo' | 'stack';
  /** `urgent` closes the queued dialog on screen and goes first. */
  priority?: 'normal' | 'urgent';
  /** Calls with the same key share one dialog and one answer. */
  dedupeKey?: string;
  /** Adds custom content to the dialog. */
  compose?: (dialog: WarAlertDialog) => void;
  container?: HTMLElement;
};

interface Entry {
  urgent: boolean;
  run(): Promise<void>;
  preempt(): void;
  requeue: boolean;
}

const queue: Entry[] = [];
const keys = new Map<string, Promise<WarAlertDialogResult>>();
let current: Entry | undefined;

async function pump(): Promise<void> {
  if (current) return;
  current = queue.shift();
  if (!current) return;
  const entry = current;
  await entry.run();
  current = undefined;
  void pump();
}

/** Insert an entry behind the urgent entries and ahead of the rest. */
function updateQueueBehindUrgent(entry: Entry): void {
  const at = queue.findIndex((other) => !other.urgent);
  queue.splice(at < 0 ? queue.length : at, 0, entry);
}

/** Start an entry now (stack), jump the queue (urgent) or wait its turn. */
function applyQueueMode(entry: Entry, queueMode: string): void {
  if (queueMode === 'stack') void entry.run();
  else if (entry.urgent) {
    updateQueueBehindUrgent(entry);
    if (current && !current.urgent) current.preempt();
    void pump();
  } else {
    queue.push(entry);
    void pump();
  }
}

function open(options: WarAlertDialogOptions): Promise<WarAlertDialogResult> {
  const {
    queueMode = 'fifo',
    priority = 'normal',
    dedupeKey,
    compose,
    container,
    ...properties
  } = options;
  const same = dedupeKey ? keys.get(dedupeKey) : undefined;
  if (same) return same;
  let dialog: WarAlertDialog | undefined;
  let answer!: (result: WarAlertDialogResult) => void;
  const promise = new Promise<WarAlertDialogResult>((resolve) => {
    answer = resolve;
  });
  const entry: Entry = {
    urgent: priority === 'urgent',
    requeue: false,
    preempt() {
      entry.requeue = true;
      dialog?.close('preempted');
    },
    async run() {
      dialog = document.createElement('war-alert-dialog');
      Object.assign(dialog, properties);
      compose?.(dialog);
      (container ?? document.body).append(dialog);
      const result = await dialog.show();
      dialog.remove();
      if (entry.requeue) {
        entry.requeue = false;
        updateQueueBehindUrgent(entry);
        return;
      }
      if (dedupeKey) keys.delete(dedupeKey);
      answer(result);
    },
  };
  if (dedupeKey) keys.set(dedupeKey, promise);
  applyQueueMode(entry, queueMode);
  return promise;
}

/** Promise-based dialogs without markup. */
export const warAlertDialog = {
  open,
  async alert(options: WarAlertDialogOptions): Promise<void> {
    await open({ ...options, hideCancel: true });
  },
  async confirm(options: WarAlertDialogOptions): Promise<boolean> {
    return (await open(options)).confirmed;
  },
  async prompt(options: WarAlertDialogOptions): Promise<string | null> {
    const result = await open({
      promptLabel: options.heading ?? 'Value',
      ...options,
    });
    return result.confirmed ? result.value : null;
  },
  /** Warns before a session expires. Resolves `true` when it is extended. */
  async sessionTimeout(
    seconds: number,
    options: WarAlertDialogOptions = {},
  ): Promise<boolean> {
    const result = await open({
      heading: 'Your session is about to expire',
      intent: 'warning',
      confirmLabel: 'Extend Session',
      cancelLabel: 'Sign out',
      sessionSeconds: seconds,
      priority: 'urgent',
      ...options,
    });
    return result.confirmed;
  },
};

/** Asks before leaving a page with unsaved changes. */
export function createRouterGuard(
  isDirty: () => boolean,
  options: WarAlertDialogOptions = {},
): () => Promise<boolean> {
  return async () =>
    !isDirty() ||
    warAlertDialog.confirm({
      heading: 'Discard unsaved changes?',
      intent: 'warning',
      confirmLabel: 'Discard',
      dedupeKey: 'war-router-guard',
      ...options,
    });
}

export interface WarAlertDialogState {
  open: boolean;
  loading: boolean;
  error: unknown;
  outcome: 'confirm' | 'cancel' | null;
}

/** Framework-free state machine for a custom alert dialog. */
export function createAlertDialogController(confirmAction?: () => unknown) {
  let state: WarAlertDialogState = {
    open: false,
    loading: false,
    error: null,
    outcome: null,
  };
  const listeners = new Set<(state: WarAlertDialogState) => void>();
  const set = (patch: Partial<WarAlertDialogState>) => {
    state = { ...state, ...patch };
    for (const listener of listeners) listener(state);
  };
  return {
    getState: () => state,
    subscribe(listener: (state: WarAlertDialogState) => void) {
      listeners.add(listener);
      listener(state);
      return () => void listeners.delete(listener);
    },
    open: () => set({ open: true, error: null, outcome: null }),
    cancel() {
      if (state.open && !state.loading) set({ open: false, outcome: 'cancel' });
    },
    async confirm() {
      if (!state.open || state.loading) return;
      set({ loading: true, error: null });
      try {
        await confirmAction?.();
        set({ loading: false, open: false, outcome: 'confirm' });
      } catch (error) {
        set({ loading: false, error });
      }
    },
  };
}

/** Test helper that drives a dialog the way a user would. */
export function createAlertDialogDriver(dialog: WarAlertDialog) {
  const find = (selector: string) =>
    dialog.shadowRoot?.querySelector<HTMLElement>(selector);
  const settled = async () => {
    await dialog.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
  };
  const click = async (part: string) => {
    find(`[part=${part}]`)?.click();
    await settled();
  };
  return {
    settled,
    state: () => dialog.getAttribute('data-war-state'),
    async open() {
      void dialog.show();
      await settled();
    },
    confirm: () => click('confirm'),
    cancel: () => click('cancel'),
    async type(text: string) {
      const field = find('.field') as HTMLInputElement | null | undefined;
      if (!field) return;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await settled();
    },
  };
}

/** Registers the dialog under another tag, for example per micro-frontend. */
export function defineWarAlertDialog(
  tag: `${string}-${string}`,
  registry: CustomElementRegistry = customElements,
): void {
  if (!registry.get(tag)) registry.define(tag, class extends WarAlertDialog {});
}
