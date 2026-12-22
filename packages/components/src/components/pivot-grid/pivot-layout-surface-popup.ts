import { type TemplateResult, html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import type { PopupState, PopupMembers, MemberWindow, FieldListOptions } from './pivot-layout-aliases.js';
import type { PivotLayoutController } from './pivot-layout-ui.js';
import { applyFilter } from './pivot-layout-surface-apply.js';
import { renderFormFilter, renderPopupType, renderLabelFilter } from './pivot-layout-surface-forms.js';

/** Escape closes without applying and returns focus; Ctrl+A selects every member. */
export function handlePopupKey(ctl: PivotLayoutController, e: KeyboardEvent): void {
  const p = ctl.popup;
  if (!p) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    ctl.popup = undefined;
    ctl.host.requestUpdate();
    const back = ctl.popupReturn;
    void ctl.host.updateComplete.then(() => back?.focus());
    return;
  }
  if (
    (e.key === 'a' || e.key === 'A') &&
    (e.ctrlKey || e.metaKey) &&
    (e.target as HTMLElement).getAttribute?.('type') !== 'search'
  ) {
    e.preventDefault();
    for (const m of ctl.popupMembers()) p.selected.add(m.key);
    ctl.host.requestUpdate();
    return;
  }
  if (e.key === 'Tab') {
    const items = [
      ...(ctl.host.shadowRoot?.querySelectorAll<HTMLElement>(
        '.popup input, .popup select, .popup button',
      ) ?? []),
    ].filter((x) => !x.hasAttribute('disabled'));
    const first = items[0];
    const last = items[items.length - 1];
    let at: Element | null | undefined;
    try {
      at = ctl.host.shadowRoot?.activeElement;
    } catch {
      at = undefined;
    }
    if (e.shiftKey && at === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && at === last) {
      e.preventDefault();
      first?.focus();
    }
  }
}

/** Renders the popup of the field list. */
export function renderPopup(ctl: PivotLayoutController, p: PopupState, members: PopupMembers, win: MemberWindow, fl: FieldListOptions): TemplateResult {
        return html`<div
            class="popup"
            role="dialog"
            aria-modal="true"
            aria-label=${ctl.t('filter.title', { field: ctl.captionOf(p.field) })}
            @keydown=${(e: KeyboardEvent) => handlePopupKey(ctl, e)}
          >
            ${renderPopupType(ctl, p)}
            ${
              p.mode === 'value' || p.mode === 'topN' || p.mode === 'date'
                ? renderFormFilter(ctl, p)
                : p.mode === 'label'
                ? renderLabelFilter(ctl, p)
                : renderMembersFilter(ctl, p, members, win, fl)
            }
            ${p.error ? html`<div class="popup-error" role="alert">${p.error}</div>` : nothing}
            ${renderPopupButtons(ctl, p)}
          </div>`;
}

/** Renders the members filter of the field list. */
export function renderMembersFilter(ctl: PivotLayoutController, p: PopupState, members: PopupMembers, win: MemberWindow, fl: FieldListOptions): TemplateResult {
  return html`
    ${renderPopupSearch(ctl, p, fl)}
    ${renderSelectAll(ctl, p, members)}
    ${renderMembersList(ctl, p, members, win)}
    ${renderIncludeToggle(ctl, p)}
  `;
}

/** Renders the popup search of the field list. */
export function renderPopupSearch(ctl: PivotLayoutController, p: PopupState, fl: FieldListOptions): TemplateResult | typeof nothing {
                      return fl?.filterPopup?.search === false
                        ? nothing
                        : html`<input
                            type="search"
                            class="popup-search"
                            aria-label=${ctl.t('filter.search')}
                            .value=${p.query}
                            @input=${(e: Event) => {
                              const text = (e.target as HTMLInputElement)
                                .value;
                              clearTimeout(p.timer);
                              const delay =
                                fl?.filterPopup?.searchDebounceMs ?? 0;
                              const run = () => {
                                p.query = text;
                                p.scroll = 0;
                                ctl.host.dispatchEvent(
                                  new CustomEvent('war-member-search', {
                                    detail: {
                                      field: p.field,
                                      query: text,
                                      count: ctl.popupMembers().length,
                                    },
                                    bubbles: true,
                                    composed: true,
                                  }),
                                );
                                ctl.host.fetchPopupMembers(p.field, text);
                                ctl.host.requestUpdate();
                              };
                              if (delay > 0) p.timer = setTimeout(run, delay);
                              else run();
                            }}
                          />`;
}

/** Renders the select all of the field list. */
export function renderSelectAll(ctl: PivotLayoutController, p: PopupState, members: PopupMembers): TemplateResult {
                    return html`<label
                      ><input
                        type="checkbox"
                        data-action="select-all"
                        .checked=${members.length > 0 && members.every((m) => p.selected.has(m.key))}
                        .indeterminate=${members.some((m) => p.selected.has(m.key)) && !members.every((m) => p.selected.has(m.key))}
                        @change=${(e: Event) => {
                          const on = (e.target as HTMLInputElement).checked;
                          for (const m of members)
                            if (on) p.selected.add(m.key);
                            else p.selected.delete(m.key);
                          ctl.host.requestUpdate();
                        }}
                      />
                      ${ctl.t('filter.selectAll')}</label
                    >`;
}

/** Renders the members list of the field list. */
export function renderMembersList(ctl: PivotLayoutController, p: PopupState, members: PopupMembers, win: MemberWindow): TemplateResult {
                    return html`<div
                      class="members"
                      role="listbox"
                      aria-multiselectable="true"
                      @scroll=${(e: Event) => {
                        p.scroll = (e.target as HTMLElement).scrollTop;
                        ctl.host.requestUpdate();
                      }}
                    >
                      <div
                        class="spacer"
                        style=${cssomStyle({ 'block-size': `${win.before}px` })}
                      ></div>
                      ${members.slice(win.start, win.end).map(
                        (m, i) =>
                          html`<label
                            class="member"
                            role="option"
                            aria-selected=${String(p.selected.has(m.key))}
                            aria-posinset=${win.start + i + 1}
                            aria-setsize=${members.length}
                            ><input
                              type="checkbox"
                              data-member=${m.key}
                              .checked=${p.selected.has(m.key)}
                              @change=${(e: Event) => {
                                if ((e.target as HTMLInputElement).checked)
                                  p.selected.add(m.key);
                                else p.selected.delete(m.key);
                                ctl.host.requestUpdate();
                              }}
                            />
                            ${m.label}</label
                          >`,
                      )}
                      <div
                        class="spacer"
                        style=${cssomStyle({ 'block-size': `${win.after}px` })}
                      ></div>
                    </div>`;
}

/** Renders the include toggle of the field list. */
export function renderIncludeToggle(ctl: PivotLayoutController, p: PopupState): TemplateResult {
                    return html`<label
                      ><input
                        type="radio"
                        name="ftype"
                        data-type="include"
                        .checked=${p.type === 'include'}
                        @change=${() => {
                          p.type = 'include';
                          ctl.host.requestUpdate();
                        }}
                      />
                      ${ctl.t('filter.include')}</label
                    >
                    <label
                      ><input
                        type="radio"
                        name="ftype"
                        data-type="exclude"
                        .checked=${p.type === 'exclude'}
                        @change=${() => {
                          p.type = 'exclude';
                          ctl.host.requestUpdate();
                        }}
                      />
                      ${ctl.t('filter.exclude')}</label
                    >`;
}

/** Renders the popup buttons of the field list. */
export function renderPopupButtons(ctl: PivotLayoutController, p: PopupState): TemplateResult {
            return html`<button
              type="button"
              data-action="filter-apply"
              ?disabled=${p.mode === 'label' && !(p.value ?? '').trim()}
              @click=${() => applyFilter(ctl)}
            >
              ${ctl.t('filter.apply')}
            </button>
            <button
              type="button"
              data-action="filter-clear"
              @click=${() => {
                ctl.clearFieldFilter(p.field);
                ctl.popup = undefined;
                ctl.host.requestUpdate();
              }}
            >
              ${ctl.t('filter.clear')}
            </button>
            <button
              type="button"
              data-action="filter-cancel"
              @click=${() => {
                ctl.popup = undefined;
                ctl.host.requestUpdate();
              }}
            >
              ${ctl.t('filter.cancel')}
            </button>`;
}
