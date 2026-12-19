import { html, nothing } from 'lit';
import { literal, html as shtml, unsafeStatic } from 'lit/static-html.js';
import { relativeTimeLabel } from './toast-i18n.js';
import { warnToast } from './toast-warnings.js';
import type { WarToastActionHelpers, WarToastRenderContext, WarToastSnapshot, WarToastType } from './toast-store.js';
import type { ToasterHost } from './toaster-host.js';
import type { WarToaster } from './war-toaster.js';

/** Executes expandGroup for WarToaster. */
export function expandGroup(host: ToasterHost, groupId: string, expanded = true): void {
  if (expanded === host.expandedGroups.has(groupId)) return;
  if (expanded) host.expandedGroups.add(groupId);
  else host.expandedGroups.delete(groupId);
  const count = (host.bound?.getSnapshot() ?? []).filter(
    (toast) => toast.groupId === groupId && toast.state !== 'queued',
  ).length;
  host.dispatchEvent(
    new CustomEvent('war-toaster-group-change', {
      bubbles: true,
      composed: true,
      detail: { groupId, expanded, count },
    }),
  );
  host.requestUpdate();
}

/** Executes renderGroupSummary for WarToaster. */
export function renderGroupSummary(host: ToasterHost, groupId: string, members: readonly WarToastSnapshot[],) {
  const template = host.groupSummary ?? '{count} new {group}';
  const text = template
    .replace('{count}', String(members.length))
    .replace('{group}', groupId);
  return html`<div
    part="toast summary"
    data-type="neutral"
    data-group=${groupId}
    role="status"
  >
    <span part="message">${text}</span>
    <button
      part="action"
      type="button"
      aria-expanded="false"
      @click=${() => host.expandGroup(groupId)}
    >
      ${host.messages?.['toastGroupExpand'] ? host.text('toastGroupExpand') : 'Show'}
    </button>
    <button
      part="close"
      type="button"
      aria-label=${host.text('toastClose')}
      @click=${() => {
        for (const member of members) host.close(member.id, 'user');
      }}
    >
      ×
    </button>
  </div>`;
}

/** Executes renderText for WarToaster. */
export function renderText(host: ToasterHost, toast: WarToastSnapshot) {
  const names = host.classNames;
  const type = `toastType_${toast.type}` as 'toastClose';
  const severity =
    host.severityLabel && toast.type !== 'neutral'
      ? html`<span part="severity" class="severity"
          >${host.text(type)}:</span
        >`
      : nothing;
  const tag =
    toast.titleTag && toast.titleTag !== 'div'
      ? unsafeStatic(toast.titleTag)
      : literal`div`;
  // prettier-ignore
  return html`${shtml`<${tag} part="title" dir="auto" class=${names?.title ?? ''} id="${toast.id}-title">${severity}${toast.message}</${tag}>`}
    ${toast.description ? html`<div part="description" dir="auto" id="${toast.id}-desc" class=${names?.description ?? ''}>${toast.description}</div>` : nothing}`;
}

/** Executes renderExtras for WarToaster. */
export function renderExtras(host: ToasterHost, toast: WarToastSnapshot) {
  const value = toast.progressValue;
  const expanded = host.expanded.has(toast.id);
  return html`${
    value === null || value === undefined
      ? nothing
      : html`<progress
          part="task-progress"
          max="100"
          .value=${value}
          aria-label=${host.text('toastProgress')}
        ></progress>`
  }${
    toast.expandable && toast.lines
      ? html`<button
          part="expand"
          type="button"
          aria-expanded=${expanded ? 'true' : 'false'}
          @click=${() => {
            if (expanded) host.expanded.delete(toast.id);
            else host.expanded.add(toast.id);
            host.requestUpdate();
          }}
        >
          ${host.text(expanded ? 'toastShowLess' : 'toastShowMore')}
        </button>`
      : nothing
  }`;
}

/** Executes renderAvatar for WarToaster. */
export function renderAvatar(host: ToasterHost, toast: WarToastSnapshot) {
  const avatar = toast.avatar;
  if (!avatar) return nothing;
  return typeof avatar === 'string'
    ? html`<img part="avatar" src=${avatar} alt="" />`
    : html`<span part="avatar" aria-hidden="true">${avatar}</span>`;
}

/** Executes renderTimestamp for WarToaster. */
export function renderTimestamp(host: ToasterHost, toast: WarToastSnapshot) {
  if (!toast.showRelativeTime || toast.timestamp === undefined)
    return nothing;
  const now = Date.now();
  return html`<time
    part="timestamp"
    datetime=${new Date(toast.timestamp).toISOString()}
    title=${new Intl.DateTimeFormat(host.localize.locale, {
      dateStyle: 'medium',
      timeStyle: 'medium',
    }).format(toast.timestamp)}
    >${relativeTimeLabel(
      toast.timestamp,
      now,
      host.localize.locale,
      toast.relativeTimeStyle,
      host.text('toastJustNow'),
    )}</time
  >`;
}

/** Executes roleFor for WarToaster. */
export function roleFor(host: ToasterHost, toast: WarToastSnapshot): string {
  const politeness =
    toast.politeness ??
    host.politenessMap?.[toast.type as WarToastType] ??
    (toast.type === 'error' ? 'assertive' : 'polite');
  return toast.role ?? (politeness === 'assertive' ? 'alert' : 'status');
}

/** Executes context for WarToaster. */
export function context(host: ToasterHost, toast: WarToastSnapshot): WarToastRenderContext {
  const store = host.store;
  const ids = {
    root: toast.id,
    title: `${toast.id}-title`,
    description: `${toast.id}-desc`,
  };
  return {
    toast,
    data: toast.data,
    type: toast.type,
    state: toast.state,
    remainingMs: store.getRemaining(toast.id) ?? 0,
    paused: toast.state === 'paused',
    ids,
    titleId: ids.title,
    formatters: store.formatters,
    dismiss: (reason = 'user') => store.dismiss(toast.id, { reason }),
    update: (patch) => store.update(toast.id, patch),
    pauseTimer: () => store.pause(toast.id, 'api'),
    resumeTimer: () => store.resume(toast.id, 'api'),
    runAction: (id) => {
      const action = [toast.action, ...(toast.actions ?? [])].find(
        (a) => a?.id === id,
      );
      if (action) host.act(toast, action);
    },
    getRootProps: () => ({
      role: host.roleFor(toast),
      'aria-atomic': 'true',
      'data-toast-id': toast.id,
    }),
    getCloseProps: () => ({
      type: 'button',
      'aria-label': toast.closeLabel ?? host.text('toastClose'),
      'data-toast-close': '',
    }),
  };
}

/** Executes renderedContent for WarToaster. */
export function renderedContent(host: ToasterHost, toast: WarToastSnapshot): Node | null {
  const cached = host.rendered.get(toast.id);
  if (cached?.snapshot === toast) return cached.node;
  let node: Node | null = null;
  try {
    const output = toast.render?.(host.context(toast));
    if (typeof output === 'string')
      node = host.ownerDocument.createTextNode(output);
    else if (output) node = output;
  } catch (error) {
    warnToast('WT-W007', `a render function failed (${String(error)}).`);
  }
  if (
    node instanceof Element &&
    toast.headless &&
    !node.hasAttribute('role')
  ) {
    warnToast(
      'WT-W008',
      'a headless render did not apply getRootProps(); added the live-region role.',
    );
    node.setAttribute('role', host.roleFor(toast));
    node.setAttribute('aria-atomic', 'true');
  }
  host.rendered.set(toast.id, { snapshot: toast, node });
  return node;
}

/** Executes customActions for WarToaster. */
export function customActions(host: ToasterHost, toast: WarToastSnapshot): Node | null {
  const key = `${toast.id}:actions`;
  const cached = host.rendered.get(key);
  if (cached?.snapshot === toast) return cached.node;
  const find = (id: string) =>
    [toast.action, ...(toast.actions ?? [])].find((a) => a?.id === id);
  const helpers: WarToastActionHelpers = {
    bindAction: (element, actionId) => {
      const action = find(actionId);
      if (!action) {
        warnToast('WT-W009', `no action \"${actionId}\" to bind.`);
        return () => undefined;
      }
      const run = () => host.act(toast, action);
      element.addEventListener('click', run);
      element.dataset['action'] = actionId;
      return () => element.removeEventListener('click', run);
    },
    getActionProps: (actionId) => ({
      type: 'button',
      'data-action': actionId,
      ...(find(actionId)?.key
        ? { 'aria-keyshortcuts': find(actionId)!.key! }
        : {}),
    }),
  };
  let node: Node | null = null;
  try {
    node = toast.renderActions?.(host.context(toast), helpers) ?? null;
  } catch (error) {
    warnToast('WT-W007', `renderActions failed (${String(error)}).`);
  }
  if (
    node instanceof Element &&
    !node.querySelector('[data-action]') &&
    !node.hasAttribute('data-action')
  )
    warnToast(
      'WT-W009',
      'renderActions did not bind any action; use helpers.bindAction().',
    );
  host.rendered.set(key, { snapshot: toast, node });
  return node;
}
