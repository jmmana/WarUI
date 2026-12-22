/** Declared actions until their code loads, or when it cannot: a plain button and queued shortcuts. */
import { html } from 'lit';
import { loadFeature } from '../../base/features.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type { CardAction } from './card-actions-types.js';
import type { CardHost } from './card-host.js';
import { safeHref } from './card-interaction.js';
import type * as Actions from './features/actions.js';

/** `false` while the first load runs, `true` once it has failed. */
const failed = new WeakMap<CardHost, boolean>();

/** Notes a failed load so the button reflects what it can still do. */
function handleLoadFailure(host: CardHost): void {
  if (failed.has(host)) return;
  failed.set(host, false);
  void loadFeature<typeof Actions>(host, 'actions').then((feature) => {
    if (feature) return;
    failed.set(host, true);
    host.requestUpdate();
  });
}

/** Without its code an action cannot confirm or toggle, so only a plain one runs. */
function getNeedsCode(host: CardHost, action: CardAction): boolean {
  return (
    action.actionType === 'toggle' ||
    action.actionType === 'switch' ||
    !!action.confirm ||
    (!!action.destructive && host.confirmDestructive)
  );
}

/** Runs the action through its code, or fires `war-action` when that cannot load. */
async function handlePendingClick(host: CardHost, action: CardAction): Promise<void> {
  const feature = await loadFeature<typeof Actions>(host, 'actions');
  if (feature)
    return feature.getActions(host).activate(action, undefined, 'pointer');
  if (getNeedsCode(host, action)) return;
  const detail = { id: action.id, parent: '', source: 'pointer', until: () => undefined };
  if (!host.emit('action', detail, { cancelable: true })) return;
  const url = action.actionType === 'link' ? safeHref(action.href ?? '') : '';
  if (url) host.navigate(url, action.target === '_blank');
}

/** The first declared action as a plain button; it keeps the room of the actions. */
export function renderPendingActions(host: CardHost): unknown {
  const action = host.primaryAction ?? host.secondaryActions[0]!;
  handleLoadFailure(host);
  const disabled =
    host.disabled ||
    host.busy ||
    host.actionsDisabled ||
    host.actionDisabled.includes(action.id) ||
    !!host.actionResult?.locked ||
    (failed.get(host) === true && getNeedsCode(host, action));
  return html`<button
    type="button"
    part="action action-primary"
    data-pending
    data-action=${action.id}
    ?disabled=${disabled}
    @click=${() => void handlePendingClick(host, action)}
  >
    ${action.label}
  </button>`;
}

/**
 * Keeps a shortcut pressed before the code arrived and runs it then. The browser
 * default of a modified key is prevented now, while that is still possible.
 */
export function handlePendingShortcut(host: CardHost, event: KeyboardEvent): void {
  const { key, ctrlKey, metaKey, altKey, shiftKey, isComposing, repeat, defaultPrevented } = event;
  const bound = [host.primaryAction, ...host.secondaryActions].some(
    (action) =>
      action &&
      (host.actionShortcut[action.id] ?? action.shortcut)?.toLowerCase().split('+').pop() ===
        key.toLowerCase(),
  );
  if (!bound || defaultPrevented) return;
  const path = event.composedPath();
  const replay = {
    key, ctrlKey, metaKey, altKey, shiftKey, isComposing, repeat,
    defaultPrevented: false,
    composedPath: () => path,
    preventDefault: () => undefined,
  } as unknown as KeyboardEvent;
  if (ctrlKey || metaKey || altKey) event.preventDefault();
  handleFeatureCall<typeof Actions>(host, 'actions', (feature) =>
    feature.getActions(host).onShortcut(replay),
  );
}
