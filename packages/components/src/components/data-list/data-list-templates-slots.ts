import { html,nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { isPlaceholder } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { toText } from './text.js';
import type { WarDataListItemSlots,WarDataListTemplateContext,WarDataListTemplateResult } from './types.js';
import { getEditorView } from './data-list-editor-rows.js';
import { highlighted } from './data-list-filters-chips.js';

/** Executes context for WarDataList. */
export function context(host: DataListHost, row: Row): WarDataListTemplateContext {
  return {
    item: row.item,
    index: row.index,
    first: row.index === 0,
    last: row.index === host.rows.length - 1,
    even: row.index % 2 === 0,
    odd: row.index % 2 === 1,
    layout: host.currentLayout(),
    fmt: host.fmt,
    locale: host.getLocale(),
    dir: host.getDirection(),
  };
}

/** Executes content for WarDataList. */
export function getContent(host: DataListHost, row: Row): WarDataListTemplateResult | string {
  if (host.editing?.key === row.key) return getEditorView(host, row);
  if (isPlaceholder(row.item))
    return (
      host.placeholderTemplate ??
      html`<span class="placeholder">Loading</span>`
    );
  const ctxKey = `${row.index === 0}${row.index === host.rows.length - 1}${row.index % 2}`;
  if (row.content === undefined || row.ctxKey !== ctxKey) {
    row.ctxKey = ctxKey;
    host.renderCount.set(row.key, (host.renderCount.get(row.key) ?? 0) + 1);
    try {
      row.content = getTemplateFor(host, row, host.context(row));
    } catch (error) {
      host.event('templateError', { key: row.key, index: row.index, error });
      row.content = html`<span class="template-error"
        >${host.label(row)}</span
      >`;
    }
  }
  return row.content;
}

/** Executes templateFor for WarDataList. */
export function getTemplateFor(host: DataListHost, row: Row, ctx: WarDataListTemplateContext,): WarDataListTemplateResult | string {
  const layout = host.currentLayout();
  const chosen = host.templateSelector?.(row.item, row.index);
  const definition =
    chosen === undefined ? undefined : host.templates?.[chosen];
  if (
    definition &&
    (!definition.layouts || definition.layouts.includes(layout))
  )
    return definition.render(row.item, row.index, ctx);
  const byLayout = host.layoutTemplates?.[layout];
  if (byLayout) return byLayout(row.item, row.index, ctx);
  if (layout !== 'list' && host.cardTemplate)
    return host.cardTemplate(row.item, row.index, ctx);
  if (host.itemTemplate) return host.itemTemplate(row.item, row.index, ctx);
  if (host.itemSlots) return getSlotContent(host, row, layout !== 'list');
  if (host.highlightMatches && host.searchTerm && !host.itemSlots)
    return html`${highlighted(host, host.label(row))}${host.descriptionField ? html`<span class="description">${highlighted(host, String(host.fieldAccessor(row.item, host.descriptionField, row.index)))}</span>` : nothing}`;
  return html`${host.label(row)}${host.descriptionField ? html`<span class="description">${host.fieldAccessor(row.item, host.descriptionField, row.index)}</span>` : nothing}`;
}

/** Executes slotValue for WarDataList. */
export function slotValue(host: DataListHost, row: Row, name: keyof WarDataListItemSlots): unknown {
  const accessor = host.itemSlots?.[name];
  return accessor === undefined
    ? undefined
    : host.fieldAccessor(row.item, accessor, row.index);
}

/** Executes picture for WarDataList. */
export function picture(host: DataListHost, value: unknown, row: Row, cls: string) {
  const text = String(value);
  if (/^(https?:|\/|data:image)/.test(text))
    return host.failedMedia.has(row.key)
      ? (host.mediaFallback ??
          html`<span
            class="fallback"
            role="img"
            aria-label="Image unavailable"
          ></span>`)
      : html`<img
          class=${cls}
          src=${text}
          alt=""
          loading=${host.mediaLoading}
          @error=${() => {
            host.failedMedia.add(row.key);
            row.content = undefined;
            host.requestUpdate();
          }}
        />`;
  return html`<span class=${cls}>${text}</span>`;
}

/** Executes slotContent for WarDataList. */
export function getSlotContent(host: DataListHost, row: Row, card: boolean): WarDataListTemplateResult {
  const bd = host.bidiIsolation ? 'auto' : nothing;
  const avatar = slotValue(host, row, 'avatar');
  const media = slotValue(host, row, 'media');
  const title = slotValue(host, row, 'title') ?? host.label(row);
  const subtitle = slotValue(host, row, 'subtitle');
  const meta = slotValue(host, row, 'meta');
  const actions = slotValue(host, row, 'actions');
  const list = Array.isArray(actions)
    ? actions
    : actions === undefined
      ? []
      : [actions];
  return html`${media === undefined ? nothing : html`<div class="slot media" part="media" style=${styleMap({ 'aspect-ratio': String(host.mediaAspectRatio) })}>${picture(host, media, row, 'media-img')}</div>`}${avatar === undefined || card ? nothing : html`<div class="slot avatar" part="avatar">${picture(host, avatar, row, 'avatar-img')}</div>`}
    <div class="slot body">
      <div class="slot title" part="title" dir=${bd}>${toText(title)}</div>
      ${subtitle === undefined ? nothing : html`<div class="slot subtitle" part="subtitle" dir=${bd}>${toText(subtitle)}</div>`}
    </div>
    ${meta === undefined ? nothing : html`<div class="slot meta" part="meta" dir=${bd}>${toText(meta)}</div>`}${
      list.length
        ? html`<div class="slot actions" part="actions">
            ${list.map((action) => {
              const id =
                typeof action === 'object' && action
                  ? toText((action as { id?: unknown }).id)
                  : String(action);
              const label =
                typeof action === 'object' && action
                  ? toText((action as { label?: unknown }).label ?? id)
                  : String(action);
              return html`<button
                type="button"
                @click=${(event: Event) => {
                  event.stopPropagation();
                  host.event('itemAction', {
                    key: row.key,
                    item: row.item,
                    index: row.index,
                    action: id,
                  });
                }}
              >
                ${label}
              </button>`;
            })}
          </div>`
        : nothing
    }`;
}

/** Executes label for WarDataList. */
export function label(host: DataListHost, row: Row): string {
  return String(
    typeof row.item === 'object'
      ? host.fieldAccessor(row.item, host.textField, row.index)
      : (row.item ?? ''),
  );
}
