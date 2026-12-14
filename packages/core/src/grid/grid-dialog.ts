export interface DialogButton {
  readonly id: string;
  readonly label: string;
  readonly primary?: boolean;
}

export interface DialogRequest {
  readonly title: string;
  /** Plain text, or HTML that is sanitized unless `allowHtml` is `true`. */
  readonly content?: string;
  readonly html?: boolean;
  /** Developer opt-out of sanitizing. */
  readonly allowHtml?: boolean;
  readonly buttons?: readonly DialogButton[];
  readonly dismissible?: boolean;
}

export interface OpenDialog {
  readonly title: string;
  readonly content: string;
  readonly buttons: readonly DialogButton[];
  readonly dismissible: boolean;
}

export interface GridDialogHost {
  readonly active: () => OpenDialog | null;
  readonly queued: () => number;
  readonly open: (request: DialogRequest) => Promise<string | null>;
  /** Closes the open dialog with a button id, or null for dismissal. */
  readonly close: (result: string | null) => void;
  /** True while pointer and keyboard input must not reach the grid. */
  readonly blocksGrid: () => boolean;
  /** Escape or backdrop: closes only when dismissible. */
  readonly dismiss: () => boolean;
  /** Focus handling: the cell to return to, and where focus goes on open. */
  readonly returnFocusTo: () => string | null;
  /** Called when the grid is destroyed. Open and queued dialogs resolve with null. */
  readonly destroy: () => void;
}

export function sanitizeDialogHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1\s*>/giu, '')
    .replace(
      /<\/?(?!b\b|i\b|em\b|strong\b|br\b|p\b|ul\b|ol\b|li\b|code\b)[a-z][^>]*>/giu,
      '',
    )
    .replace(/\s(on\w+|style)\s*=\s*("[^"]*"|'[^']*')/giu, '');
}

export interface DialogHostOptions {
  /** Id of the active cell when a dialog opens, for focus return. */
  readonly activeCell: () => string | null;
  readonly onOpen?: (dialog: OpenDialog) => void;
  readonly onClose?: (result: string | null) => void;
}

export function createGridDialog(options: DialogHostOptions): GridDialogHost {
  let current: {
    dialog: OpenDialog;
    resolve: (v: string | null) => void;
    cell: string | null;
  } | null = null;
  const queue: {
    request: DialogRequest;
    resolve: (v: string | null) => void;
  }[] = [];
  let destroyed = false;
  const show = (
    request: DialogRequest,
    resolve: (v: string | null) => void,
  ) => {
    const raw = request.content ?? '';
    const content = request.html
      ? request.allowHtml
        ? raw
        : sanitizeDialogHtml(raw)
      : raw.replace(/[<>&]/gu, (c) => `&#${c.charCodeAt(0)};`);
    const dialog: OpenDialog = {
      title: request.title,
      content,
      buttons: request.buttons ?? [{ id: 'ok', label: 'OK', primary: true }],
      dismissible: request.dismissible ?? true,
    };
    current = { dialog, resolve, cell: options.activeCell() };
    options.onOpen?.(dialog);
  };
  const close = (result: string | null) => {
    if (!current) return;
    const done = current;
    current = null;
    options.onClose?.(result);
    done.resolve(result);
    const next = queue.shift();
    if (next && !destroyed) show(next.request, next.resolve);
  };
  return {
    active: () => current?.dialog ?? null,
    queued: () => queue.length,
    blocksGrid: () => current !== null,
    returnFocusTo: () => current?.cell ?? null,
    open: (request) =>
      new Promise((resolve) => {
        if (destroyed) return resolve(null);
        if (current) queue.push({ request, resolve });
        else show(request, resolve);
      }),
    close(result) {
      if (
        current &&
        result !== null &&
        !current.dialog.buttons.some((b) => b.id === result)
      )
        throw new RangeError(`Unknown dialog button "${result}".`);
      close(result);
    },
    dismiss() {
      if (!current?.dialog.dismissible) return false;
      close(null);
      return true;
    },
    destroy() {
      destroyed = true;
      for (const q of queue.splice(0)) q.resolve(null);
      close(null);
    },
  };
}
