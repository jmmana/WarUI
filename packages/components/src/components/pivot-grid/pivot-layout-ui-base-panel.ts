import { type TemplateResult, nothing, html } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import type { FieldList } from './pivot-layout-aliases.js';
import { PIVOT_AREAS } from './pivot-layout.js';
import { PivotLayoutTreeRowsBase } from './pivot-layout-ui-base-tree-rows.js';

/** Renders the field list panel of the field list controller. */
export abstract class PivotLayoutPanelBase extends PivotLayoutTreeRowsBase {
  /** The field list panel. */
  renderPanel(): TemplateResult | typeof nothing {
    const fl = this.host.fieldList;
    if (!fl?.enabled || !this.visible) return nothing;
    const variant = fl.layout ?? 'stacked';
    const w = this.model.working;
    const empty =
      !w.rows.length &&
      !w.columns.length &&
      !w.values.length &&
      !w.filters.length;
    return html`<aside
      class="field-list"
      part="field-list"
      role=${fl.mode === 'dialog' ? 'dialog' : 'complementary'}
      aria-label=${this.t('a11y.fieldList')}
      data-mode=${fl.mode ?? 'docked'}
      data-position=${fl.position ?? 'end'}
      data-layout=${variant}
      data-zone-grid=${fl.zoneGrid ?? '2x2'}
      style=${cssomStyle({ 'inline-size': (this.panelWidth ?? fl.width) ? `${this.panelWidth ?? fl.width}px` : undefined })}
    >
      ${this.renderPanelHead()}
      ${this.renderPanelTree(fl, variant)}
      ${this.renderPanelZones(fl, variant, empty)}
      ${this.renderSplitter(fl)}
      ${this.message ? html`<p class="message" role="alert" aria-live="assertive">${this.message}</p>` : nothing}
      ${this.renderPanelFooter(fl)}
      ${this.renderConfirm()}
    </aside>`;
  }


  protected renderPanelHead(): TemplateResult {
    return html`
      <header class="panel-head">
        <h3>${this.t('fieldList.title')}</h3>
        <button
          type="button"
          data-action="close"
          aria-label=${this.t('fieldList.close')}
          @click=${() => this.hide()}
        >
          ×
        </button>
      </header>
    `;
  }


  protected renderPanelTree(fl: FieldList, variant: string): TemplateResult | typeof nothing {
        return variant !== 'zonesOnly'
          ? html`${
              fl.search?.enabled !== false
                ? html`<input
                    type="search"
                    role="searchbox"
                    class="search"
                    aria-label=${this.t('fieldList.search')}
                    .value=${this.searchQuery}
                    @input=${(e: Event) => this.setSearch((e.target as HTMLInputElement).value)}
                  />`
                : nothing
            }${this.treeRows()}`
          : nothing;
  }


  protected renderPanelZones(fl: FieldList, variant: string, empty: boolean): TemplateResult | typeof nothing {
        return variant !== 'treeOnly'
          ? html`<div class="zones" part="zones">
              ${PIVOT_AREAS.map((a) => this.zone(a, false, fl.allowDragDrop !== false, fl.allowDragDrop !== false))}
              ${variant === 'zonesOnly' && empty ? html`<p class="hint">${this.t('fieldList.empty')}</p>` : nothing}
            </div>`
          : nothing;
  }


  protected renderSplitter(fl: FieldList): TemplateResult | typeof nothing {
        return fl.resizable
          ? html`<div
              class="splitter"
              role="separator"
              tabindex="0"
              aria-orientation="vertical"
              aria-label=${this.t('fieldList.splitter')}
              aria-valuenow=${this.panelWidth ?? fl.width ?? 280}
              aria-valuemin="160"
              aria-valuemax="640"
              @keydown=${(e: KeyboardEvent) => {
                const now = this.panelWidth ?? fl.width ?? 280;
                const step =
                  e.key === 'ArrowLeft' ? -16 : e.key === 'ArrowRight' ? 16 : 0;
                if (!step) return;
                e.preventDefault();
                this.panelWidth = Math.min(640, Math.max(160, now + step));
                this.host.requestUpdate();
              }}
            ></div>`
          : nothing;
  }


  protected renderPanelFooter(fl: FieldList): TemplateResult {
    return html`
      <footer class="panel-foot">
        ${this.renderDeferToggle(fl)}
        ${this.renderPendingButtons(fl)}
        ${this.renderHistoryButtons()}
      </footer>
    `;
  }


  protected renderDeferToggle(fl: FieldList): TemplateResult | typeof nothing {
          return fl.showUpdateModeToggle
            ? html`<label
                ><input
                  type="checkbox"
                  data-action="defer"
                  .checked=${fl.updateMode === 'deferred'}
                  @change=${(e: Event) => this.setUpdateMode((e.target as HTMLInputElement).checked ? 'deferred' : 'immediate')}
                />
                ${this.t('fieldList.defer')}</label
              >`
            : nothing;
  }


  protected renderPendingButtons(fl: FieldList): TemplateResult | typeof nothing {
          return this.model.hasPending() || fl.updateMode === 'deferred'
            ? html`<button
                  type="button"
                  data-action="apply"
                  ?disabled=${!this.model.hasPending()}
                  @click=${() => this.model.applyPending()}
                >
                  ${this.t('fieldList.apply')}</button
                ><button
                  type="button"
                  data-action="discard"
                  ?disabled=${!this.model.hasPending()}
                  @click=${() => {
                    this.model.discardPending();
                    this.host.requestUpdate();
                  }}
                >
                  ${this.t('fieldList.discard')}
                </button>`
            : nothing;
  }


  protected renderHistoryButtons(): TemplateResult | typeof nothing {
          return this.host.layoutHistory?.enabled
            ? html`<button
                  type="button"
                  data-action="undo"
                  ?disabled=${!this.model.canUndo()}
                  @click=${() => this.model.undo()}
                >
                  ${this.t('fieldList.undo')}</button
                ><button
                  type="button"
                  data-action="redo"
                  ?disabled=${!this.model.canRedo()}
                  @click=${() => this.model.redo()}
                >
                  ${this.t('fieldList.redo')}
                </button>`
            : nothing;
  }


  protected renderConfirm(): TemplateResult | typeof nothing {
        return this.confirming
          ? html`<div
              class="confirm"
              role="alertdialog"
              aria-label=${this.t('confirm.pending')}
            >
              <p>${this.t('confirm.pending')}</p>
              <button
                type="button"
                data-action="confirm-apply"
                @click=${() => this.resolveConfirm(true)}
              >
                ${this.t('fieldList.apply')}
              </button>
              <button
                type="button"
                data-action="confirm-discard"
                @click=${() => this.resolveConfirm(false)}
              >
                ${this.t('fieldList.discard')}
              </button>
            </div>`
          : nothing;
  }


  setUpdateMode(mode: 'immediate' | 'deferred'): void {
    const fl = this.host.fieldList;
    if (!fl) return;
    if (mode === 'immediate' && this.model.hasPending()) {
      this.confirming = true;
      return this.host.requestUpdate();
    }
    fl.updateMode = mode;
    this.host.requestUpdate();
  }


  protected resolveConfirm(apply: boolean): void {
    this.confirming = false;
    if (apply) this.model.applyPending();
    else this.model.discardPending();
    if (this.host.fieldList) this.host.fieldList.updateMode = 'immediate';
    this.host.requestUpdate();
  }
}
