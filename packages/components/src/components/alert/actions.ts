import { html, nothing, type TemplateResult } from 'lit';

/** One action rendered inside a `war-alert`. */
export interface WarAlertAction {
  id: string;
  label: string;
  /** Renders a link instead of a button. */
  href?: string;
  destructive?: boolean;
  loading?: boolean;
  disabled?: boolean;
  /** Single key, honored only while focus is inside the alert. */
  shortcut?: string;
  /** Name of the visual group. */
  group?: string;
  /** Undo semantics: emits `war-undo` as well. */
  undo?: boolean;
  /** Milliseconds after which an undo action stops working. */
  expiresIn?: number;
  /** Severity and text applied to the alert after the action runs. */
  result?: { severity?: string; heading?: string; description?: string };
}

/** An embedded form control. */
export interface WarAlertFormControl {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'number' | 'checkbox';
  value?: string;
  required?: boolean;
}

export type WarAlertPlacedAction = WarAlertAction & { primary: boolean };

export interface ActionSource {
  primaryAction: WarAlertAction | undefined;
  secondaryActions: readonly WarAlertAction[] | undefined;
  undoAction: WarAlertAction | undefined;
  actionOrder: 'auto' | 'primary-first' | 'primary-last';
}

const RTL_OR_PRIMARY_LAST = /^(ar|he|fa|ur)\b|^(en-GB-mac)$/i;

/** Primary first unless the order (or the locale convention) says otherwise. @exception default-path */
export function orderedActions(
  source: ActionSource,
  locale: string,
): WarAlertPlacedAction[] {
  const primary = source.primaryAction
    ? [{ ...source.primaryAction, primary: true }]
    : [];
  const rest = [
    ...(source.undoAction ? [{ ...source.undoAction, undo: true }] : []),
    ...(source.secondaryActions ?? []),
  ].map((action) => ({ ...action, primary: false }));
  const last =
    source.actionOrder === 'primary-last' ||
    (source.actionOrder === 'auto' && RTL_OR_PRIMARY_LAST.test(locale));
  return last ? [...rest, ...primary] : [...primary, ...rest];
}

/** The primary action never moves into the overflow menu. @exception default-path */
export function splitOverflow(
  actions: WarAlertPlacedAction[],
  max: number,
): [WarAlertPlacedAction[], WarAlertPlacedAction[]] {
  if (!(max > 0) || actions.length <= max) return [actions, []];
  let room = max - (actions.some((action) => action.primary) ? 1 : 0);
  const shown: WarAlertPlacedAction[] = [];
  const hidden: WarAlertPlacedAction[] = [];
  for (const action of actions)
    if (action.primary || room-- > 0) shown.push(action);
    else hidden.push(action);
  return [shown, hidden];
}

export interface ActionView {
  disabled(action: WarAlertAction): boolean;
  loading(action: WarAlertAction): boolean;
  run(action: WarAlertAction, event: Event): void;
  testId(suffix: string): string | undefined;
}

/** Render action. @exception default-path */
function renderAction(action: WarAlertPlacedAction, view: ActionView) {
  const disabled = view.disabled(action);
  const loading = view.loading(action);
  const kind = action.destructive
    ? 'destructive'
    : action.undo
      ? 'undo'
      : action.primary
        ? 'primary'
        : 'secondary';
  const content = html`${
    loading ? html`<span part="spinner" aria-hidden="true"></span>` : nothing
  }${action.label}${
    action.shortcut
      ? html`<kbd aria-hidden="true">${action.shortcut}</kbd>`
      : nothing
  }`;
  return action.href && !disabled
    ? html`<a
        part="action action-link"
        data-id=${action.id}
        data-kind=${kind}
        data-testid=${view.testId(`action-${action.id}`) ?? nothing}
        href=${action.href}
        @click=${(event: Event) => view.run(action, event)}
        >${content}</a
      >`
    : html`<button
        type="button"
        part="action"
        data-id=${action.id}
        data-kind=${kind}
        data-testid=${view.testId(`action-${action.id}`) ?? nothing}
        ?disabled=${disabled}
        aria-busy=${loading ? 'true' : nothing}
        aria-keyshortcuts=${action.shortcut ?? nothing}
        @click=${(event: Event) => view.run(action, event)}
      >
        ${content}
      </button>`;
}

/** Actions partitioned into groups, keeping DOM (keyboard) order. @exception default-path */
export function renderActionList(
  actions: WarAlertPlacedAction[],
  view: ActionView,
): TemplateResult[] {
  const groups: [string, WarAlertPlacedAction[]][] = [];
  for (const action of actions) {
    const name = action.group ?? '';
    const last = groups.at(-1);
    if (last && last[0] === name) last[1].push(action);
    else groups.push([name, [action]]);
  }
  return groups.map(
    ([name, list]) =>
      html`<span
        part="action-group"
        role=${name ? 'group' : nothing}
        aria-label=${name || nothing}
        >${list.map((action) => renderAction(action, view))}</span
      >`,
  );
}

/** Form values. @exception default-path */
export function formValues(form: HTMLFormElement): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of Array.from(form.querySelectorAll('input')))
    values[field.name] =
      field.type === 'checkbox' ? String(field.checked) : field.value;
  return values;
}
