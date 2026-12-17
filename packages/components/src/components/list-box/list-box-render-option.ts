import { html, nothing, type TemplateResult } from 'lit';
import { readText, type WarListBoxEntry } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Executes renderOption for WarListBox. */
export function renderOption(host: ListBoxHost, entry: WarListBoxEntry, position: number, total: number, colors: readonly string[],): TemplateResult {
  if (entry.separator)
    return html`<li class="separator" role="presentation"></li>`;
  const selected = host.value.includes(entry.value);
  const checkable = host.preset === 'settings' || host.preset === 'checklist';
  const id = `${host.uid}-${CSS.escape(entry.value)}`;
  const role =
    host.mode === 'menu'
      ? 'menuitem'
      : host.mode === 'navigate'
        ? nothing
        : 'option';
  const color = colors.length
    ? colors[
        [...new Set(host.entries.map((e) => host.groupOf(e)))].indexOf(
          host.groupOf(entry),
        ) % colors.length
      ]
    : '';
  const mark =
    host.mode === 'select' && !checkable && !host.itemTemplate
      ? host.checkboxes || host.indicator === 'checkbox'
        ? html`<span class="box" aria-hidden="true"
            >${
              selected
                ? '☑'
                : host.cascade &&
                    host.descendants(entry.value).some((v) =>
                      host.value.includes(v),
                    )
                  ? '▣'
                  : '☐'
            }</span
          >`
        : host.indicator === 'check'
          ? html`<span class="box" aria-hidden="true"
              >${selected ? '✓' : ''}</span
            >`
          : nothing
      : nothing;
  const content = html`
    ${
      host.reorderable && host.dragHandle
        ? html`<span class="box handle" aria-hidden="true">⠿</span>`
        : nothing
    }
    ${mark}${host.renderBody(entry, selected)}
  `;
  const drag = host.reorderable || !!host.dragGroup;
  const match = host.findMode && host.matchedValues.includes(entry.value);
  const tooltip = entry.item.tooltip ?? '';
  if (host.mode === 'navigate')
    return html`<li role="presentation">
      <a
        class="option"
        part="option"
        id=${id}
        href=${entry.item.href ?? '#'}
        data-value=${entry.value}
        ?data-active=${host.activeValue === entry.value}
        aria-current=${selected ? 'page' : nothing}
        @click=${() => {
          host.activate(entry.value, 'pointer');
          host.apply([entry.value], 'pointer');
        }}
        >${content}</a
      >
    </li>`;
  return html`<li
    class="option"
    part="option"
    id=${id}
    role=${role}
    data-value=${entry.value}
    data-testid=${host.testid ? `${host.testid}-${entry.value}` : nothing}
    data-state=${selected ? 'selected' : 'idle'}
    data-diff=${
      host.preset === 'diff'
        ? readText(entry.item, 'change') || nothing
        : nothing
    }
    ?data-read=${host.preset === 'activity' && !!entry.item['read']}
    ?data-active=${host.activeValue === entry.value}
    ?data-match=${match}
    ?data-current=${
      match && host.matchedValues[host.matchIndex] === entry.value
    }
    title=${host.showOnFocus ? nothing : tooltip || nothing}
    style=${`--level:${entry.level}${color ? `;box-shadow:inset 4px 0 0 ${color}` : ''}`}
    aria-selected=${
      host.mode === 'select' && !checkable ? String(selected) : nothing
    }
    aria-checked=${
      checkable ? String(Boolean(entry.item['checked'])) : nothing
    }
    aria-disabled=${entry.item.disabled || host.disabled ? 'true' : nothing}
    aria-expanded=${
      entry.childValues.length
        ? String(!!host.expandedKeys?.includes(entry.value))
        : nothing
    }
    aria-level=${entry.level ? entry.level + 1 : nothing}
    aria-posinset=${position}
    aria-setsize=${total}
    draggable=${drag && !host.locked ? 'true' : nothing}
    @click=${(e: MouseEvent) => host.onClick(e, entry)}
    @dblclick=${() => {
      if (host.editOnDoubleClick) host.edit(entry.value);
      else if (host.activateOn === 'dblclick')
        host.activate(entry.value, 'pointer');
    }}
    @pointerenter=${() => {
      host.tooltipFor = entry.value;
      host.dismissedTooltip = false;
      if (host.hoverActivates) host.activeValue = entry.value;
      if (host.hoverActivates || tooltip || host.previewTemplate)
        host.requestUpdate();
    }}
    @contextmenu=${(e: Event) => {
      if (!host.actions) return;
      e.preventDefault();
      if (!host.value.includes(entry.value))
        host.toggle(entry.value, 'pointer');
      host.menuOpen = true;
      host.requestUpdate();
    }}
    @dragstart=${(e: DragEvent) => host.onDragStart(e, entry.value)}
    @dragover=${(e: DragEvent) => {
      if (drag) e.preventDefault();
    }}
    @drop=${(e: DragEvent) => host.onDrop(e, entry.value)}
  >
    ${content}
  </li>`;
}
