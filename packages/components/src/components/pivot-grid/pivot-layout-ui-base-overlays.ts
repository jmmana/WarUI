import type { PivotLayoutController } from './pivot-layout-ui.js';
import { type TemplateResult, html, nothing } from 'lit';
import { windowRange } from './pivot-field-tree.js';
import { PivotLayoutFilterBase } from './pivot-layout-ui-base-filter.js';
import { getLayoutSurface, loadLayoutSurface } from './pivot-layout-surface-loader.js';

/** Renders the overlays, move menu and value dialog of the field list controller. */
export abstract class PivotLayoutOverlaysBase extends PivotLayoutFilterBase {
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
    const surface = p || this.menu || d ? getLayoutSurface() : undefined;
    if ((p || this.menu || d) && !surface) this.loadSurface();
    return html`
      <div class="live" role="status" aria-live="polite" aria-atomic="true">
        ${this.announcement}
      </div>
      ${this.restoring ? html`<div class="restoring" role="status" aria-busy="true">${this.t('persist.loading')}</div>` : nothing}
      ${this.menu && surface ? surface.renderMenu(this.asController(), menuInfo) : nothing}
      ${p && surface ? surface.renderPopup(this.asController(), p, members, win, fl) : nothing}
      ${d && surface ? surface.renderDialog(this.asController(), d, fl, w) : nothing}
    `;
  }


  /** The pending download of the popup, menu and dialog code, while one is open. */
  surfaceLoad: Promise<void> | undefined;


  /** Loads the open-panel code and repaints; closes what was opened when it fails. */
  protected loadSurface(): void {
    this.surfaceLoad ??= loadLayoutSurface().then((surface) => {
      this.surfaceLoad = undefined;
      if (!surface) this.popup = this.menu = this.dialog = undefined;
      this.host.requestUpdate();
    });
  }


  /** This controller under its public type, for the lazily loaded renderers. */
  protected abstract asController(): PivotLayoutController;
}
