export interface GridExternalLinkPolicy {
  readonly target?: '_self' | '_blank';
  readonly rel?: string;
  readonly showHost?: boolean;
  readonly confirmExternal?: boolean;
}
export interface GridExternalLinkActivation {
  readonly url: URL;
  readonly event: MouseEvent;
}

export function hardenGridLink(
  anchor: HTMLAnchorElement,
  url: URL,
  text: string,
  policy: GridExternalLinkPolicy = {},
  activate?: (activation: GridExternalLinkActivation) => boolean | void,
): void {
  const doc = anchor.ownerDocument;
  const external = url.origin !== new URL(doc.baseURI).origin;
  anchor.target = policy.target ?? '_self';
  const tokens = new Set(
    (policy.rel ?? '').toLowerCase().split(/\s+/u).filter(Boolean),
  );
  tokens.delete('opener');
  if (external || anchor.target === '_blank') tokens.add('noopener');
  if (external) tokens.add('noreferrer');
  if (tokens.size) anchor.rel = [...tokens].join(' ');
  if (external && policy.showHost && url.hostname) {
    const host = doc.createElement('span');
    host.textContent = ` (${url.hostname})`;
    anchor.append(host);
    anchor.setAttribute('aria-label', `${text} (${url.hostname})`);
  }
  if (!external) return;

  let openDialog: HTMLDialogElement | undefined;
  const handle = (event: MouseEvent) => {
    if (event.defaultPrevented || (event.button !== 0 && event.button !== 1))
      return;
    if (activate?.({ url: new URL(url.href), event }) === false) {
      event.preventDefault();
      return;
    }
    if (!policy.confirmExternal || event.defaultPrevented) return;
    event.preventDefault();
    if (openDialog?.open) return;

    const dialog = doc.createElement('dialog');
    dialog.setAttribute('aria-label', 'Confirm external navigation');
    const message = doc.createElement('p');
    message.textContent = `Continue to ${url.hostname || url.protocol}?`;
    const cancel = doc.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Cancel';
    cancel.autofocus = true;
    cancel.addEventListener('click', () => dialog.close());
    const confirm = doc.createElement('a');
    confirm.textContent = 'Continue';
    confirm.href = url.href;
    confirm.target =
      event.button === 1 || event.metaKey || event.ctrlKey || event.shiftKey
        ? '_blank'
        : anchor.target;
    confirm.rel = [...new Set([...tokens, 'noopener', 'noreferrer'])].join(' ');
    confirm.addEventListener('click', () => dialog.close());
    dialog.addEventListener(
      'close',
      () => {
        dialog.remove();
        openDialog = undefined;
        if (anchor.isConnected) anchor.focus();
      },
      { once: true },
    );
    dialog.append(message, cancel, confirm);
    doc.body.append(dialog);
    openDialog = dialog;
    dialog.showModal();
  };
  anchor.addEventListener('click', handle);
  anchor.addEventListener('auxclick', handle);
}
