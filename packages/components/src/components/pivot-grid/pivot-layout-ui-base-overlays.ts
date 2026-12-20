import { type TemplateResult, html, nothing } from 'lit';
import { windowRange } from './pivot-field-tree.js';
import type { MenuInfo, DialogState, FieldListOptions } from './pivot-layout-aliases.js';
import { PIVOT_AREAS, PivotLayoutModel } from './pivot-layout.js';
import { dflt } from './pivot-layout-defaults.js';
import { PivotLayoutPopupBase } from './pivot-layout-ui-base-popup.js';

/** Renders the overlays, move menu and value dialog of the field list controller. */
export abstract class PivotLayoutOverlaysBase extends PivotLayoutPopupBase {
  /** Popups, menus, dialogs and the live region. */
  renderOverlays(): TemplateResult {
    const p = this.popup;
    const members = p ? this.popupMembers() : [];
    const itemH = 28;
    const win = p
      ? windowRange(members.length, itemH, p.scroll, 224)
      : { start: 0, end: 0, before: 0, after: 0 };
    const d = this.dialog;
    const fl = this.host.fieldList;
    const w = this.model.working;
    const menuInfo = this.menu ? this.model.fieldInfo(this.menu.id) : undefined;
    return html`
      <div class="live" role="status" aria-live="polite" aria-atomic="true">
        ${this.announcement}
      </div>
      ${this.restoring ? html`<div class="restoring" role="status" aria-busy="true">${this.t('persist.loading')}</div>` : nothing}
      ${this.menu ? this.renderMenu(menuInfo) : nothing}
      ${p ? this.renderPopup(p, members, win, fl) : nothing}
      ${d ? this.renderDialog(d, fl, w) : nothing}
    `;
  }


  protected renderMenu(menuInfo: MenuInfo): TemplateResult {
          return html`<div
              class="menu"
              role="menu"
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                  const id = this.menu?.id;
                  this.menu = undefined;
                  this.host.requestUpdate();
                  if (id)
                    void this.host.updateComplete.then(() =>
                      this.focusChip(id),
                    );
                }
              }}
            >
              ${PIVOT_AREAS.map(
                (a) =>
                  html`<button
                    type="button"
                    role="menuitem"
                    data-move=${a}
                    ?disabled=${!this.allowedIn(this.menu?.id ?? '', a)}
                    @click=${() => this.menuMove(a)}
                  >
                    ${this.t('menu.moveTo', { area: this.areaLabel(a) })}
                  </button>`,
              )}
              ${this.renderMenuActions(menuInfo)}
            </div>`;
  }


  protected renderMenuActions(menuInfo: MenuInfo): TemplateResult {
              return html`<button
                type="button"
                role="menuitem"
                data-shift="-1"
                ?disabled=${!menuInfo?.area || menuInfo.areaIndex === 0}
                @click=${() => this.menuShift(-1)}
              >
                ${this.t('menu.up')}
              </button>
              <button
                type="button"
                role="menuitem"
                data-shift="1"
                ?disabled=${!menuInfo?.area || menuInfo.areaIndex >= this.model.areaIds(menuInfo.area).length - 1}
                @click=${() => this.menuShift(1)}
              >
                ${this.t('menu.down')}
              </button>
              <button
                type="button"
                role="menuitem"
                data-remove
                ?disabled=${!menuInfo}
                @click=${() => this.menuRemove()}
              >
                ${this.t('menu.remove')}
              </button>`;
  }


  protected renderDialog(d: DialogState, fl: FieldListOptions, w: PivotLayoutModel['working']): TemplateResult {
          return html`<div
              class="dialog"
              role="dialog"
              aria-label=${this.t('value.title', { field: this.chipLabel(d.id) })}
            >
              <label
                >${this.t('value.summary')}
                <select
                  data-field="summary"
                  @change=${(e: Event) => {
                    d.summaryType = (e.target as HTMLSelectElement).value;
                    this.host.requestUpdate();
                  }}
                >
                  ${(fl?.summaryTypes ?? dflt.summary).map((s) => html`<option value=${s} ?selected=${s === d.summaryType}>${s}</option>`)}
                </select></label
              >
              <label
                >${this.t('value.caption')}
                <input
                  type="text"
                  data-field="caption"
                  .value=${d.caption || this.t('value.autoCaption', { summary: d.summaryType, field: this.captionOf(w.values.find((v) => v.id === d.id)?.field ?? '') })}
                  @input=${(e: Event) => {
                    d.caption = (e.target as HTMLInputElement).value;
                  }}
                />
              </label>
              <button
                type="button"
                data-action="settings-apply"
                @click=${() => this.applyValueSettings()}
              >
                ${this.t('filter.apply')}
              </button>
              <button
                type="button"
                data-action="settings-cancel"
                @click=${() => {
                  this.dialog = undefined;
                  this.host.requestUpdate();
                }}
              >
                ${this.t('filter.cancel')}
              </button>
            </div>`;
  }
}
