import { html, nothing, type TemplateResult } from 'lit';
import { readText, type WarListBoxEntry } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';

/** Values of one option that its markup is drawn from. */
interface OptionState {
  selected: boolean;
  checkable: boolean;
  id: string;
  role: string | typeof nothing;
  color: string | undefined;
  match: boolean;
  tooltip: string;
  isDraggable: boolean;
}

/** Computes the selection, id, role, group colour and match state of an option. */
function computeOptionState(host: ListBoxHost, entry: WarListBoxEntry, colors: readonly string[]): OptionState {
  const role = host.mode === 'menu' ? 'menuitem' : host.mode === 'navigate' ? nothing : 'option';
  const groups = [...new Set(host.entries.map((e) => host.groupOf(e)))];
  return {
    selected: host.value.includes(entry.value),
    checkable: host.preset === 'settings' || host.preset === 'checklist',
    id: `${host.uid}-${CSS.escape(entry.value)}`,
    role,
    color: colors.length ? colors[groups.indexOf(host.groupOf(entry)) % colors.length] : '',
    match: host.findMode && host.matchedValues.includes(entry.value),
    tooltip: entry.item.tooltip ?? '',
    isDraggable: host.reorderable || !!host.dragGroup,
  };
}

/** Renders the check box or check mark of an option, or nothing. */
function renderOptionMark(host: ListBoxHost, entry: WarListBoxEntry, state: OptionState) {
  const { selected, checkable } = state;
  if (host.mode !== 'select' || checkable || host.itemTemplate) return nothing;
  if (host.checkboxes || host.indicator === 'checkbox') {
    const partial =
      host.cascade && host.descendants(entry.value).some((v) => host.value.includes(v));
    return html`<span class="box" aria-hidden="true">${selected ? '☑' : partial ? '▣' : '☐'}</span>`;
  }
  if (host.indicator === 'check')
    return html`<span class="box" aria-hidden="true">${selected ? '✓' : ''}</span>`;
  return nothing;
}

/** Renders the drag handle, mark and body of an option. */
function renderOptionContent(host: ListBoxHost, entry: WarListBoxEntry, state: OptionState) {
  return html`
    ${
      host.reorderable && host.dragHandle
        ? html`<span class="box handle" aria-hidden="true">⠿</span>`
        : nothing
    }
    ${renderOptionMark(host, entry, state)}${host.renderBody(entry, state.selected)}
  `;
}

/** Renders an option as a link when the list navigates. */
function renderNavigateOption(host: ListBoxHost, entry: WarListBoxEntry, state: OptionState, content: TemplateResult) {
  return html`<li role="presentation">
    <a
      class="option"
      part="option"
      id=${state.id}
      href=${entry.item.href ?? '#'}
      data-value=${entry.value}
      ?data-active=${host.activeValue === entry.value}
      aria-current=${state.selected ? 'page' : nothing}
      @click=${() => {
        host.activate(entry.value, 'pointer');
        host.apply([entry.value], 'pointer');
      }}
      >${content}</a
    >
  </li>`;
}

/** Handles a double click on an option: edit it or activate it. */
function handleOptionDoubleClick(host: ListBoxHost, entry: WarListBoxEntry): void {
  if (host.editOnDoubleClick) host.edit(entry.value);
  else if (host.activateOn === 'dblclick') host.activate(entry.value, 'pointer');
}

/** Handles the pointer entering an option: tooltip target and hover activation. */
function handleOptionPointerEnter(host: ListBoxHost, entry: WarListBoxEntry, tooltip: string): void {
  host.tooltipFor = entry.value;
  host.dismissedTooltip = false;
  if (host.hoverActivates) host.activeValue = entry.value;
  if (host.hoverActivates || tooltip || host.previewTemplate) host.requestUpdate();
}

/** Handles the context menu of an option: selects it and opens the actions menu. */
function handleOptionContextMenu(host: ListBoxHost, entry: WarListBoxEntry, event: Event): void {
  if (!host.actions) return;
  event.preventDefault();
  if (!host.value.includes(entry.value)) host.toggle(entry.value, 'pointer');
  host.menuOpen = true;
  host.requestUpdate();
}

/** Renders an option as a list item with its state attributes and handlers. */
function renderListOption(host: ListBoxHost, entry: WarListBoxEntry, position: number, total: number, state: OptionState, content: TemplateResult) {
  const { selected, checkable, match, tooltip, isDraggable } = state;
  const diff = host.preset === 'diff' ? readText(entry.item, 'change') || nothing : nothing;
  const expanded = entry.childValues.length ? String(!!host.expandedKeys?.includes(entry.value)) : nothing;
  const style = `--level:${entry.level}${state.color ? `;box-shadow:inset 4px 0 0 ${state.color}` : ''}`;
  return html`<li
    class="option"
    part="option"
    id=${state.id}
    role=${state.role}
    data-value=${entry.value}
    data-testid=${host.testid ? `${host.testid}-${entry.value}` : nothing}
    data-state=${selected ? 'selected' : 'idle'}
    data-diff=${diff}
    ?data-read=${host.preset === 'activity' && !!entry.item['read']}
    ?data-active=${host.activeValue === entry.value}
    ?data-match=${match}
    ?data-current=${match && host.matchedValues[host.matchIndex] === entry.value}
    title=${host.showOnFocus ? nothing : tooltip || nothing}
    style=${style}
    aria-selected=${host.mode === 'select' && !checkable ? String(selected) : nothing}
    aria-checked=${checkable ? String(Boolean(entry.item['checked'])) : nothing}
    aria-disabled=${entry.item.disabled || host.disabled ? 'true' : nothing}
    aria-expanded=${expanded}
    aria-level=${entry.level ? entry.level + 1 : nothing}
    aria-posinset=${position}
    aria-setsize=${total}
    draggable=${isDraggable && !host.locked ? 'true' : nothing}
    @click=${(e: MouseEvent) => host.onClick(e, entry)}
    @dblclick=${() => handleOptionDoubleClick(host, entry)}
    @pointerenter=${() => handleOptionPointerEnter(host, entry, tooltip)}
    @contextmenu=${(e: Event) => handleOptionContextMenu(host, entry, e)}
    @dragstart=${(e: DragEvent) => host.onDragStart(e, entry.value)}
    @dragover=${(e: DragEvent) => {
      if (isDraggable) e.preventDefault();
    }}
    @drop=${(e: DragEvent) => host.onDrop(e, entry.value)}
  >
    ${content}
  </li>`;
}

/** Executes renderOption for WarListBox. */
export function renderOption(host: ListBoxHost, entry: WarListBoxEntry, position: number, total: number, colors: readonly string[]): TemplateResult {
  if (entry.separator)
    return html`<li class="separator" role="presentation"></li>`;
  const state = computeOptionState(host, entry, colors);
  const content = renderOptionContent(host, entry, state);
  if (host.mode === 'navigate') return renderNavigateOption(host, entry, state, content);
  return renderListOption(host, entry, position, total, state, content);
}
