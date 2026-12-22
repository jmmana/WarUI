import type { WarAnchorEntry } from './anchor-model.js';
import { loadFeature, renderFeature } from '../../base/features.js';
import { html, nothing } from 'lit';
import { getAnchorHost } from './anchor-host.js';
import { AnchorBaseHandlers } from './anchor-base-handlers.js';

/** Row and list templates of the anchor. */
export abstract class AnchorBaseRender extends AnchorBaseHandlers {
  /** Renders the anchor list with its heading and items. @exception default-path */
  override render(): unknown {
    const host = getAnchorHost(this);
    host.renders++;
    const entries = this.getVisibleEntries();
    const groups = entries.filter((entry) => entry.level === 1);
    const total = entries.length;
    const title = host.getHeadingText(host.pluralMessages ? total : groups.length);
    const nav = this.renderNav(title, this.renderBody(entries));
    return html`${
        host.isNarrow
          ? html`<details part="disclosure">
              <summary>${host.getText('contents')}</summary>
              ${nav}
            </details>`
          : nav
      }
      ${
        host.textAlternative
          ? html`<p part="text-alternative">${this.describe()}</p>`
          : nothing
      } <span part="live" role="status">${host.note}</span>`;
  }

  /** Entries whose ancestors are all expanded. @exception default-path */
  private getVisibleEntries(): WarAnchorEntry[] {
    const host = getAnchorHost(this);
    let entries: WarAnchorEntry[] = [];
    try {
      entries = this.entries().filter((entry) => {
        let parent = entry.parent;
        while (parent) {
          if (host.folded.includes(parent)) return false;
          parent =
            this.entries().find((e) => e.item.id === parent)?.parent ?? '';
        }
        return true;
      });
    } catch (error) {
      queueMicrotask(() =>
        host.emitValue('error', { id: '', error: String(error) }),
      );
    }
    return entries;
  }

  /** Error, loading, empty or list state of the anchor. @exception default-path */
  private renderBody(entries: WarAnchorEntry[]) {
    const host = getAnchorHost(this);
    const total = entries.length;
    if (host.error || host.loading) return renderFeature(this, 'remote', []);
    return !total
      ? html`<div part="empty">
          <slot name="empty"
            >${host.emptyContent || host.getText('empty')}</slot
          >
        </div>`
      : this.renderList(entries);
  }

  /** The list of rows, rendered by the lazy `list` feature. */
  private renderList(entries: WarAnchorEntry[]) {
    void loadFeature(this as never, 'list');
    return renderFeature(this, 'list', [entries]);
  }

  /** Landmark with heading, progress, body and back-to-top button. @exception default-path */
  private renderNav(title: unknown, body: unknown) {
    const host = getAnchorHost(this);
    const nav = html`<nav
      part="nav"
      aria-label=${this.getAttribute('aria-label') || host.label || host.getText('navigation')}
      aria-description=${this.getAttribute('aria-description') || nothing}
      data-testid=${host.testId || nothing}
      @keydown=${host.applyKeys}
    >
      <slot name="header"></slot>
      ${title ? html`<p part="heading">${title}</p>` : nothing}
      ${renderFeature(this, 'progress', [])} ${body}
      ${renderFeature(this, 'top', [])}
      <slot name="footer"></slot>
    </nav>`;
    return nav;
  }
}
