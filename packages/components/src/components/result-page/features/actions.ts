/**
 * Actions (loaded when `actions` is set): the generated buttons and links,
 * their click handling, and `triggerAction`.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { enumOr } from '../../../base/variants.js';
import { getResultPageHost, type ResultPageHost } from '../result-page-host.js';
import type { WarResultPageAction, WarResultPageActionDetail } from '../result-page-types.js';
import { getText } from '../result-page-text.js';
import type { WarResultPage } from '../war-result-page.js';

type ListedAction = WarResultPageAction & { id: string };

/** Tells whether a link address is safe to navigate to. */
export const isSafeHref = (href: string): boolean =>
  !/^(javascript|data|vbscript):/i.test(href.replace(/[\u0000- ]/g, ''));

/** Renders the spinner or icon and the label of one action. */
export function renderActionContent(host: ResultPageHost, action: WarResultPageAction): TemplateResult {
  return html`${
      action.loading
        ? html`<span class="spinner" aria-hidden="true"></span
            ><span class="sr">${host.strings.loading}</span>`
        : action.icon
          ? html`<span aria-hidden="true">${action.icon}</span>`
          : nothing
    }<span dir="auto">${action.label}</span>`;
}

/** Emits `war-action` for a click and blocks it when inactive or canceled. */
function handleActionClick(host: WarResultPage, event: Event, action: ListedAction, index: number): void {
  if (action.disabled || action.loading) {
    event.preventDefault();
    return;
  }
  const proceed = getResultPageHost(host).emit<WarResultPageActionDetail>(
    'action',
    { id: action.id, index, label: action.label, payload: action.payload },
    { cancelable: true },
  );
  if (!proceed) event.preventDefault();
}

/** Renders one action as a link or a button. */
function renderAction(host: WarResultPage, action: ListedAction, index: number): TemplateResult {
  const internals = getResultPageHost(host);
  const inactive = Boolean(action.disabled || action.loading);
  const variant = enumOr(
    action.variant,
    ['primary', 'secondary', 'ghost'] as const,
    index === 0 ? ('primary' as const) : ('secondary' as const),
  );
  const content = renderActionContent(internals, action);
  const onClick = (event: Event) => handleActionClick(host, event, action, index);
  if (action.href && isSafeHref(action.href))
    return html`<a
      class="action"
      part="action"
      data-variant=${variant}
      data-war-action=${action.id}
      data-war-action-index=${index}
      href=${inactive ? nothing : action.href}
      target=${action.target || nothing}
      rel=${
        action.rel ||
        (action.target === '_blank' ? 'noopener noreferrer' : nothing)
      }
      role=${inactive ? 'link' : nothing}
      aria-disabled=${inactive ? 'true' : nothing}
      aria-busy=${action.loading ? 'true' : nothing}
      @click=${onClick}
      >${content}</a
    >`;
  return html`<button
    type="button"
    class="action"
    part="action"
    data-variant=${variant}
    data-war-action=${action.id}
    data-war-action-index=${index}
    ?disabled=${action.disabled}
    aria-disabled=${inactive ? 'true' : nothing}
    aria-busy=${action.loading ? 'true' : nothing}
    @click=${onClick}
  >
    ${content}
  </button>`;
}

/** Returns the valid actions of one host, each with an id, or an empty list. */
export function getActionList(host: WarResultPage): ListedAction[] {
  const source = host.actions as unknown;
  if (!Array.isArray(source)) return [];
  return source
    .filter((action): action is WarResultPageAction => typeof action === 'object' && action !== null)
    .map((action, index) => ({ ...action, label: getText(action.label), id: action.id || `action-${index + 1}` }));
}

/** Renders the generated actions of one host. */
export function render(host: WarResultPage) {
  return getActionList(host).map((action, index) => renderAction(host, action, index));
}

/** Activates an action by id or position, exactly like a click. Returns false when it cannot run. */
export async function handleActionTrigger(
  host: WarResultPage,
  idOrIndex: string | number,
): Promise<boolean> {
  await host.updateComplete;
  const list = getActionList(host);
  const index =
    typeof idOrIndex === 'number'
      ? idOrIndex
      : list.findIndex((action) => action.id === idOrIndex);
  const action = list[index];
  if (!action || action.disabled || action.loading) return false;
  host.renderRoot
    .querySelector<HTMLElement>(`[data-war-action-index="${index}"]`)
    ?.click();
  return true;
}
