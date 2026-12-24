import { type TemplateResult, html } from 'lit';
import { PIVOT_AREAS, type PivotLayoutModel } from './pivot-layout.js';
import { dflt } from './pivot-layout-defaults.js';
import type { FieldListOptions, MenuInfo, DialogState } from './pivot-layout-aliases.js';
import type { PivotLayoutController } from './pivot-layout-ui.js';
import { applyValueSettings } from './pivot-layout-surface-apply.js';

/** Renders the menu of the field list. */
export function renderMenu(ctl: PivotLayoutController, menuInfo: MenuInfo): TemplateResult {
        return html`<div
            class="menu"
            role="menu"
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'Escape') {
                const id = ctl.menu?.id;
                ctl.menu = undefined;
                ctl.host.requestUpdate();
                if (id)
                  void ctl.host.updateComplete.then(() =>
                    ctl.focusChip(id),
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
                  ?disabled=${!ctl.allowedIn(ctl.menu?.id ?? '', a)}
                  @click=${() => ctl.menuMove(a)}
                >
                  ${ctl.t('menu.moveTo', { area: ctl.areaLabel(a) })}
                </button>`,
            )}
            ${renderMenuActions(ctl, menuInfo)}
          </div>`;
}

/** Renders the menu actions of the field list. */
export function renderMenuActions(ctl: PivotLayoutController, menuInfo: MenuInfo): TemplateResult {
            return html`<button
              type="button"
              role="menuitem"
              data-shift="-1"
              ?disabled=${!menuInfo?.area || menuInfo.areaIndex === 0}
              @click=${() => ctl.menuShift(-1)}
            >
              ${ctl.t('menu.up')}
            </button>
            <button
              type="button"
              role="menuitem"
              data-shift="1"
              ?disabled=${!menuInfo?.area || menuInfo.areaIndex >= ctl.model.areaIds(menuInfo.area).length - 1}
              @click=${() => ctl.menuShift(1)}
            >
              ${ctl.t('menu.down')}
            </button>
            <button
              type="button"
              role="menuitem"
              data-remove
              ?disabled=${!menuInfo}
              @click=${() => ctl.menuRemove()}
            >
              ${ctl.t('menu.remove')}
            </button>`;
}

/** Renders the dialog of the field list. */
export function renderDialog(ctl: PivotLayoutController, d: DialogState, fl: FieldListOptions, w: PivotLayoutModel['working']): TemplateResult {
        return html`<div
            class="dialog"
            role="dialog"
            aria-label=${ctl.t('value.title', { field: ctl.chipLabel(d.id) })}
          >
            <label
              >${ctl.t('value.summary')}
              <select
                data-field="summary"
                @change=${(e: Event) => {
                  d.summaryType = (e.target as HTMLSelectElement).value;
                  ctl.host.requestUpdate();
                }}
              >
                ${(fl?.summaryTypes ?? dflt.summary).map((s) => html`<option value=${s} ?selected=${s === d.summaryType}>${s}</option>`)}
              </select></label
            >
            <label
              >${ctl.t('value.caption')}
              <input
                type="text"
                data-field="caption"
                .value=${d.caption || ctl.t('value.autoCaption', { summary: d.summaryType, field: ctl.captionOf(w.values.find((v) => v.id === d.id)?.field ?? '') })}
                @input=${(e: Event) => {
                  d.caption = (e.target as HTMLInputElement).value;
                }}
              />
            </label>
            <button
              type="button"
              data-action="settings-apply"
              @click=${() => applyValueSettings(ctl)}
            >
              ${ctl.t('filter.apply')}
            </button>
            <button
              type="button"
              data-action="settings-cancel"
              @click=${() => {
                ctl.dialog = undefined;
                ctl.host.requestUpdate();
              }}
            >
              ${ctl.t('filter.cancel')}
            </button>
          </div>`;
}
