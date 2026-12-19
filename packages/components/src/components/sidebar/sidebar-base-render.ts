import { type Row, type Section } from './sidebar-types.js';
import { renderLink, extras } from './sidebar-render-items.js';
import { getSidebarHost } from './sidebar-host.js';
import { type TemplateResult } from 'lit';
import { renderRow, renderSections, renderTools, renderBar, renderNotifications, renderHint, renderBody } from './sidebar-render-sections.js';
import { sections } from './sidebar-items.js';
import { render } from './sidebar-render-shell.js';
import { SidebarActionsBase } from './sidebar-base-actions.js';

/** Holds the resize and render members of the sidebar. */
export class SidebarRenderBase extends SidebarActionsBase {
  protected renderLink(row: Row) { return renderLink(getSidebarHost(this), row); }

  protected extras(row: Row) { return extras(getSidebarHost(this), row); }

  protected renderRow(row: Row, flat: boolean): TemplateResult { return renderRow(getSidebarHost(this), row, flat); }

  protected renderSections(sections: Section[]) { return renderSections(getSidebarHost(this), sections); }

  protected renderTools() { return renderTools(getSidebarHost(this)); }

  protected renderBar() { return renderBar(getSidebarHost(this)); }

  protected renderNotifications() { return renderNotifications(getSidebarHost(this)); }

  protected renderHint() { return renderHint(getSidebarHost(this)); }

  protected renderBody(sections: Section[]) { return renderBody(getSidebarHost(this), sections); }

  override render() { return render(getSidebarHost(this)); }
}
