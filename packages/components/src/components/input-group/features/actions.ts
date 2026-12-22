import { html } from 'lit';
import type { WarInputGroupActionDetail } from '../input-group-types.js';
import type { InputGroupHost as Host } from '../input-group-host.js';

/** Runs a named action, asking first when it is in `confirmActions`. */
export async function handleAction(
  host: Host,
  action: string,
  confirmed: boolean,
): Promise<void> {
  if (host.disabled || host.loading) return;
  const detail: WarInputGroupActionDetail = {
    action,
    value: host.value,
    values: host.values,
  };
  if (!confirmed) {
    if (!host.fire('before-action', detail, true)) return;
    if (host.confirmActions?.includes(action)) {
      host.pending = action;
      host.open = 'confirm';
      return;
    }
  }
  host.open = '';
  try {
    if (action === 'clear') host.clear();
    else if (action === 'copy') await host.copy();
    else if (action === 'generate') await host.generate();
    else if (action === 'increase') host.stepBy(1);
    else if (action === 'decrease') host.stepBy(-1);
    else if (action === 'voice' && host.voiceInput)
      setFirstValue(host, await host.voiceInput());
    else if (action === 'scan' && host.scanner)
      setFirstValue(host, await host.scanner());
    else if (action === 'submit') await host.submit();
    host.fire('action', detail);
  } catch (error) {
    host.outcome = 'failed';
    host.retried = action;
    const message = error instanceof Error ? error.message : String(error);
    host.announce(message);
    host.fire('error', { message });
  }
}

/** Runs the failed action again. */
export async function handleRetry(host: Host): Promise<void> {
  const action = host.retried;
  host.errorState = '';
  host.outcome = '';
  if (action) await host.run(action, true);
}

/** Validates and calls `onSubmit`, or submits the owning form. */
export async function handleSubmit(host: Host): Promise<void> {
  if (!host.validate()) return;
  if (host.recent && host.value)
    host.recentValues = [
      host.value,
      ...host.recentValues.filter((v) => v !== host.value),
    ].slice(0, 3);
  if (!host.onSubmit) {
    host.internals?.form?.requestSubmit();
    return;
  }
  host.loading = true;
  host.outcome = '';
  try {
    await host.onSubmit(host.values);
    host.outcome = 'done';
    host.announce(host.text('inputGroupDone'));
  } finally {
    host.loading = false;
  }
}

function setFirstValue(host: Host, value: string): void {
  host.write(host.parts[0]!.name, value);
  host.fire('change', host.detail(host.parts[0]!.name, 'user'));
}

/** Writes the value to the clipboard. */
export async function handleCopy(host: Host): Promise<void> {
  const text = host.copyFormat.split('{value}').join(host.value);
  await (host.writeClipboard ?? ((t) => navigator.clipboard.writeText(t)))(text);
  host.outcome = 'copied';
  host.announce(host.text('inputGroupCopied'));
}

/** Fills the first part with `generator()`. */
export async function applyGenerated(host: Host): Promise<void> {
  if (host.generator && !host.readOnly) setFirstValue(host, host.generator());
  await host.updateComplete;
}

/** Renders the drop down menu. */
export function renderMenu(host: Host) {
  return html`<ul part="menu" role="menu">
    ${host.menuItems?.map(
      (item) =>
        html`<li role="none">
          <button
            type="button"
            role="menuitem"
            data-menu=${item.id}
            @click=${() => host.chooseMenu(item.id)}
          >
            ${item.label}
          </button>
        </li>`,
    )}
  </ul>`;
}

/** Renders the question asked before a confirmed action. */
export function renderConfirm(host: Host) {
  return html`<div
    part="menu"
    role="alertdialog"
    aria-label=${host.confirmMessage || host.text('inputGroupConfirm')}
  >
    <p>${host.confirmMessage || host.text('inputGroupConfirm')}</p>
    <button
      type="button"
      data-confirm="yes"
      @click=${() => void host.run(host.pending, true)}
    >
      ${host.text('inputGroupYes')}
    </button>
    <button type="button" data-confirm="no" @click=${() => (host.open = '')}>
      ${host.text('inputGroupNo')}
    </button>
  </div>`;
}
