import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { renderCardShell } from './board-shell.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard } from './kanban-types.js';
import {
  getCardAssignees,
  getCardDueDate,
  getCardProgress,
} from './board-fields.js';
import { getBoardUi } from './board-state.js';
import { renderTags } from './board-tags.js';
import { getBoardLocale, type KanbanText } from './kanban-text.js';
import { canChange } from './data-access.js';

export interface CardContext {
  readonly host: KanbanHost;
  readonly text: KanbanText;
}

let isAvatarRequested = false;

/** Loads `war-avatar` the first time a card has an assignee. */
function loadAvatar(): void {
  if (isAvatarRequested) return;
  isAvatarRequested = true;
  void import('../avatar/war-avatar.js');
}

/** Renders the due date of a card, marked when it has passed. */
function renderDueDate(
  { host, text }: CardContext,
  card: KanbanCard,
): TemplateResult | typeof nothing {
  const due = getCardDueDate(card);
  if (!due) return nothing;
  const today = new Date().setHours(0, 0, 0, 0);
  const overdue = due.getTime() < today && card['completed'] !== true;
  const date = new Intl.DateTimeFormat(getBoardLocale(host), {
    month: 'short',
    day: 'numeric',
  }).format(due);
  const label = text(overdue ? 'kanbanOverdue' : 'kanbanDue', { date });
  return html`<span
    class="war-kanban-due"
    ?data-overdue=${overdue}
    title=${label}
    ><span aria-hidden="true">${overdue ? '! ' : ''}${date}</span
    ><span class="war-kanban-sr">${label}</span></span
  >`;
}

/** Renders the progress bar, due date and assignees of a card. */
function renderDetails(
  context: CardContext,
  card: KanbanCard,
): TemplateResult | typeof nothing {
  const progress = getCardProgress(card);
  const people = getCardAssignees(card);
  const due = renderDueDate(context, card);
  if (progress === undefined && !people.length && due === nothing)
    return nothing;
  if (people.length) loadAvatar();
  return html`<span class="war-kanban-details">
    ${progress === undefined ? nothing : html`<span class="war-kanban-progress" role="img" aria-label=${context.text('kanbanProgress', { value: progress })}><i style=${styleMap({ inlineSize: `${progress}%` })}></i></span>`}
    <span class="war-kanban-meta"
      >${due}<span class="war-kanban-people"
        >${people.map(
          (person) =>
            html`<war-avatar
              size="xs"
              name=${person.name}
              src=${person.src ?? nothing}
              title=${person.name}
            ></war-avatar>`,
        )}</span
      ></span
    >
  </span>`;
}

/** Renders the rename input of a card being edited, or of a new card. */
export function renderTitleInput(value: string, label: string): TemplateResult {
  return html`<input
    class="war-kanban-input"
    data-editor
    aria-label=${label}
    placeholder=${label}
    .value=${value}
    autocomplete="off"
  />`;
}

/** Renders the edit and delete buttons of a card. */
function renderCardActions(
  { host, text }: CardContext,
  card: KanbanCard,
): TemplateResult | typeof nothing {
  if (!host.editable || host.readOnly) return nothing;
  return html`<span class="war-kanban-actions">
    <button
      type="button"
      class="war-kanban-icon"
      tabindex="-1"
      data-action="edit-card"
      ?hidden=${!canChange(host, 'update')}
      ?disabled=${getBoardUi(host).pending.has(card.id)}
      aria-label=${text('kanbanEditCard', { title: card.title })}
    >
      ✎
    </button>
    <button
      type="button"
      class="war-kanban-icon"
      tabindex="-1"
      data-action="delete-card"
      ?hidden=${!canChange(host, 'delete')}
      ?disabled=${getBoardUi(host).pending.has(card.id)}
      aria-label=${text('kanbanDeleteCard', { title: card.title })}
    >
      ✕
    </button>
  </span>`;
}

/** Renders what is inside a card: the app template, the editor or the default anatomy. */
function renderCardBody(context: CardContext, card: KanbanCard): unknown {
  const { host, text } = context;
  const editing = getBoardUi(host).editing;
  if (editing?.kind === 'card' && editing.id === card.id)
    return renderTitleInput(card.title, text('kanbanCardTitle'));
  if (host.cardTemplate) return host.cardTemplate(card);
  const labels = renderTags(host, text, card);
  const details = renderDetails(context, card);
  if (labels === nothing && details === nothing) return card.title;
  return html`${labels}<span class="war-kanban-title">${card.title}</span
    >${details}`;
}

/** Returns the tab index of a card: one stop for the board, unless navigation is off. */
function getCardStop(host: KanbanHost, isActive: boolean): string {
  return isActive || host.keyboard?.navigation === false ? '0' : '-1';
}

/** Renders one card; it takes a tab stop and selection marks only when the board is interactive. */
export function renderCard(
  context: CardContext,
  card: KanbanCard,
  position: number,
  total: number,
): TemplateResult {
  const { host, text } = context;
  const ui = getBoardUi(host);
  const selectable = host.selectionMode === 'multiple';
  const selected = selectable && Boolean(host.selectedIds?.includes(card.id));
  const interactive = selectable || host.reorderable || host.editable;
  const isMovable =
    host.reorderable && !host.readOnly && canChange(host, 'move');
  const isRow = host.keyboard?.semantics === 'grid';
  const check = selectable
    ? html`<input
        type="checkbox"
        class="war-kanban-check"
        tabindex="-1"
        data-action="select-card"
        .checked=${selected}
        aria-label=${text('kanbanSelectCard', { title: card.title })}
      />`
    : nothing;
  const body = renderCardBody(context, card);
  const rest = html`${ui.pending.has(card.id) && host.pendingTemplate ? host.pendingTemplate(card) : nothing}${renderCardActions(context, card)}`;
  return renderCardShell(
    {
      id: card.id,
      role: isRow ? 'row' : null,
      ariaSelected: isRow && selectable ? String(selected) : null,
      position,
      total,
      tabIndex: interactive ? getCardStop(host, ui.activeId === card.id) : null,
      describedBy: isMovable ? 'war-kanban-help' : null,
      isMovable,
      isSelected: selected,
      isDragged: ui.dragIds.includes(card.id),
      isPending: ui.pending.has(card.id),
    },
    isRow ? nothing : check,
    isRow
      ? html`<div class="war-kanban-gridcell" role="gridcell">
          ${check}${body}${rest}
        </div>`
      : body,
    isRow ? nothing : rest,
  );
}
