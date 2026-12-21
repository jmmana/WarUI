import type { PopupState, PopupMembers, MemberWindow, FieldListOptions } from './pivot-layout-aliases.js';
import { type TemplateResult, html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { PivotLayoutFilterFormBase } from './pivot-layout-ui-base-filter-form.js';

/** Renders the filter popup and its member list of the field list controller. */
export abstract class PivotLayoutPopupBase extends PivotLayoutFilterFormBase {
  protected renderPopup(p: PopupState, members: PopupMembers, win: MemberWindow, fl: FieldListOptions): TemplateResult {
          return html`<div
              class="popup"
              role="dialog"
              aria-modal="true"
              aria-label=${this.t('filter.title', { field: this.captionOf(p.field) })}
              @keydown=${(e: KeyboardEvent) => this.onPopupKey(e)}
            >
              ${this.renderPopupType(p)}
              ${
                p.mode === 'value' || p.mode === 'topN' || p.mode === 'date'
                  ? this.renderFormFilter(p)
                  : p.mode === 'label'
                  ? this.renderLabelFilter(p)
                  : this.renderMembersFilter(p, members, win, fl)
              }
              ${p.error ? html`<div class="popup-error" role="alert">${p.error}</div>` : nothing}
              ${this.renderPopupButtons(p)}
            </div>`;
  }


  protected renderMembersFilter(p: PopupState, members: PopupMembers, win: MemberWindow, fl: FieldListOptions): TemplateResult {
    return html`
      ${this.renderPopupSearch(p, fl)}
      ${this.renderSelectAll(p, members)}
      ${this.renderMembersList(p, members, win)}
      ${this.renderIncludeToggle(p)}
    `;
  }


  protected renderPopupSearch(p: PopupState, fl: FieldListOptions): TemplateResult | typeof nothing {
                        return fl?.filterPopup?.search === false
                          ? nothing
                          : html`<input
                              type="search"
                              class="popup-search"
                              aria-label=${this.t('filter.search')}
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
                                  this.host.dispatchEvent(
                                    new CustomEvent('war-member-search', {
                                      detail: {
                                        field: p.field,
                                        query: text,
                                        count: this.popupMembers().length,
                                      },
                                      bubbles: true,
                                      composed: true,
                                    }),
                                  );
                                  this.host.fetchPopupMembers(p.field, text);
                                  this.host.requestUpdate();
                                };
                                if (delay > 0) p.timer = setTimeout(run, delay);
                                else run();
                              }}
                            />`;
  }


  protected renderSelectAll(p: PopupState, members: PopupMembers): TemplateResult {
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
                            this.host.requestUpdate();
                          }}
                        />
                        ${this.t('filter.selectAll')}</label
                      >`;
  }


  protected renderMembersList(p: PopupState, members: PopupMembers, win: MemberWindow): TemplateResult {
                      return html`<div
                        class="members"
                        role="listbox"
                        aria-multiselectable="true"
                        @scroll=${(e: Event) => {
                          p.scroll = (e.target as HTMLElement).scrollTop;
                          this.host.requestUpdate();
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
                                  this.host.requestUpdate();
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


  protected renderIncludeToggle(p: PopupState): TemplateResult {
                      return html`<label
                        ><input
                          type="radio"
                          name="ftype"
                          data-type="include"
                          .checked=${p.type === 'include'}
                          @change=${() => {
                            p.type = 'include';
                            this.host.requestUpdate();
                          }}
                        />
                        ${this.t('filter.include')}</label
                      >
                      <label
                        ><input
                          type="radio"
                          name="ftype"
                          data-type="exclude"
                          .checked=${p.type === 'exclude'}
                          @change=${() => {
                            p.type = 'exclude';
                            this.host.requestUpdate();
                          }}
                        />
                        ${this.t('filter.exclude')}</label
                      >`;
  }


  protected renderPopupButtons(p: PopupState): TemplateResult {
              return html`<button
                type="button"
                data-action="filter-apply"
                ?disabled=${p.mode === 'label' && !(p.value ?? '').trim()}
                @click=${() => this.applyFilter()}
              >
                ${this.t('filter.apply')}
              </button>
              <button
                type="button"
                data-action="filter-clear"
                @click=${() => {
                  this.clearFieldFilter(p.field);
                  this.popup = undefined;
                  this.host.requestUpdate();
                }}
              >
                ${this.t('filter.clear')}
              </button>
              <button
                type="button"
                data-action="filter-cancel"
                @click=${() => {
                  this.popup = undefined;
                  this.host.requestUpdate();
                }}
              >
                ${this.t('filter.cancel')}
              </button>`;
  }
}
