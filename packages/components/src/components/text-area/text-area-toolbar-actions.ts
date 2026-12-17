import type { WarTextAreaToolbarItem } from './text-area-presentation-helpers.js';
import { applyWrapShortcut } from './text-area-editing-helpers.js';
import type { WarTextAreaToolbarActionDetail } from './text-area-event-types.js';
import { html, nothing, type TemplateResult } from 'lit';
import { getShadowActiveElement } from './text-area-accessibility.js';
import { focusTextarea } from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Handle toolbar item click for the text area. */
export function handleToolbarItemClick(
  host: WarTextAreaHost,
  item: WarTextAreaToolbarItem,
  position: 'header' | 'footer',
): void {
  if (host.disabled || item.disabled) return;
  const ta = host.textareaElement;
  const ro = host.readOnly;
  switch (item.action) {
    case 'bold':
      if (!ro && ta) {
        const wrapped = applyWrapShortcut(
          host.value,
          ta.selectionStart,
          ta.selectionEnd,
          '**',
          '**',
        );
        applyEditedValue(
          host,
          wrapped.text,
          wrapped.selectionStart,
          wrapped.selectionEnd,
          'shortcut',
          { groupKind: 'discrete' },
        );
        focusTextarea(host, undefined, false);
      }
      break;
    case 'italic':
      if (!ro && ta) {
        const wrapped = applyWrapShortcut(
          host.value,
          ta.selectionStart,
          ta.selectionEnd,
          '*',
          '*',
        );
        applyEditedValue(
          host,
          wrapped.text,
          wrapped.selectionStart,
          wrapped.selectionEnd,
          'shortcut',
          { groupKind: 'discrete' },
        );
        focusTextarea(host, undefined, false);
      }
      break;
    case 'code':
      if (!ro && ta) {
        const wrapped = applyWrapShortcut(
          host.value,
          ta.selectionStart,
          ta.selectionEnd,
          '`',
          '`',
        );
        applyEditedValue(
          host,
          wrapped.text,
          wrapped.selectionStart,
          wrapped.selectionEnd,
          'shortcut',
          { groupKind: 'discrete' },
        );
        focusTextarea(host, undefined, false);
      }
      break;
    case 'link':
      if (!ro && ta) {
        const s = ta.selectionStart;
        const e = ta.selectionEnd;
        const selected = host.value.slice(s, e) || 'link';
        const nextText = `${host.value.slice(0, s)}[${selected}](url)${host.value.slice(e)}`;
        const urlStart = s + selected.length + 3;
        applyEditedValue(host, nextText, urlStart, urlStart + 3, 'shortcut', {
          groupKind: 'discrete',
        });
        focusTextarea(host, undefined, false);
      }
      break;
    case 'clear':
      host.clear();
      break;
    case 'copy':
      void host.copy();
      break;
    case 'fullscreen':
      host.toggleFullscreen();
      break;
    case 'undo':
      host.undo();
      break;
    case 'redo':
      host.redo();
      break;
    case 'find':
      if (host.findOpen) host.closeFind();
      else host.openFind(true);
      break;
    default:
      break;
  }

  if (typeof item.onClick === 'function') {
    item.onClick(host);
  }

  host.emit<WarTextAreaToolbarActionDetail>('text-area-toolbar-action', {
    id: item.id,
    item,
    position,
  });
}

/** Render data toolbar items for the text area. */
export function renderDataToolbarItems(
  host: WarTextAreaHost,
  items: readonly WarTextAreaToolbarItem[],
  position: 'header' | 'footer',
): TemplateResult<1>[] {
  return items.map((item) => {
    if (item.kind === 'divider') {
      return html`<span class="toolbar-divider" role="separator"></span>`;
    }
    if (item.kind === 'label') {
      return html`<span class="toolbar-label"
        >${item.text ?? item.label}</span
      >`;
    }
    const isReadOnlyBlocked =
      host.readOnly &&
      item.action !== 'copy' &&
      item.action !== 'fullscreen' &&
      item.action !== 'find' &&
      item.action !== 'custom' &&
      item.action !== undefined;
    return html`<button
      type="button"
      part="toolbar-item"
      class="tool-btn"
      aria-label=${item.label}
      title=${item.shortcut ? `${item.label} (${item.shortcut})` : item.label}
      aria-pressed=${
        item.kind === 'toggle' ? (item.pressed ? 'true' : 'false') : nothing
      }
      ?disabled=${host.disabled || Boolean(item.disabled) || isReadOnlyBlocked}
      @mousedown=${(e: MouseEvent) => e.preventDefault()}
      @click=${() => handleToolbarItemClick(host, item, position)}
    >
      ${item.icon ? html`<span aria-hidden="true">${item.icon}</span>` : nothing}
      ${item.text ?? item.label}
    </button>`;
  });
}

/** Handle toolbar key down for the text area. */
export function handleToolbarKeyDown(
  host: WarTextAreaHost,
  event: KeyboardEvent,
): void {
  if (
    event.key !== 'ArrowRight' &&
    event.key !== 'ArrowLeft' &&
    event.key !== 'Home' &&
    event.key !== 'End'
  ) {
    return;
  }
  const bar = event.currentTarget as HTMLElement | null;
  if (!bar) return;
  const controls = Array.from(
    bar.querySelectorAll<HTMLElement>(
      'button:not([disabled]), select:not([disabled])',
    ),
  );
  if (controls.length === 0) return;
  const active = getShadowActiveElement(host) as HTMLElement | null;
  const idx = active ? controls.indexOf(active) : -1;
  const isRtl = host.resolvedDirection === 'rtl';
  let nextIdx = -1;
  if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = controls.length - 1;
  else if (event.key === 'ArrowRight') {
    const step = isRtl ? -1 : 1;
    nextIdx =
      idx === -1
        ? isRtl
          ? controls.length - 1
          : 0
        : (idx + step + controls.length) % controls.length;
  } else if (event.key === 'ArrowLeft') {
    const step = isRtl ? 1 : -1;
    nextIdx =
      idx === -1
        ? isRtl
          ? 0
          : controls.length - 1
        : (idx + step + controls.length) % controls.length;
  }
  if (nextIdx >= 0) {
    event.preventDefault();
    controls[nextIdx]?.focus();
  }
}
