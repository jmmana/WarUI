import type { WarAnchorEntry } from './anchor-model.js';
import { loadFeature } from '../../base/features.js';
import { html, nothing } from 'lit';
import { getAnchorHost } from './anchor-host.js';
import { renderList } from './anchor-row.js';
import type * as List from './features/list.js';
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
    const title = host.getHeadingText(
      host.pluralMessages ? total : groups.length,
    );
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
    const body = host.error
      ? html`<div part="error" role="alert">
          ${host.error}
          <button type="button" @click=${() => void this.retry()}>
            ${host.getText('retry')}
          </button>
        </div>`
      : host.loading
        ? html`<div part="loading" role="status">
            ${host.getText('loading')}
          </div>`
        : !total
          ? html`<div part="empty">
              <slot name="empty"
                >${host.emptyContent || host.getText('empty')}</slot
              >
            </div>`
          : this.renderRows(entries);
    return body;
  }

  /** Plain links now; the lazy `list` feature adds the rest to the same rows. */
  private renderRows(entries: WarAnchorEntry[]) {
    const host = getAnchorHost(this);
    void loadFeature(this as never, 'list');
    const list = this.feature<typeof List>('list');
    return renderList(host, entries, list?.getListExtras(host, entries));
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
      ${
        host.progress
          ? html`<div
              part="progress"
              role="progressbar"
              aria-label=${host.getText('contents')}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${Math.round(host.ratio * 100)}
            >
              <span style=${`inline-size:${host.ratio * 100}%`}></span>
            </div>`
          : nothing
      }
      ${body}
      ${
        host.backToTop
          ? html`<button
              type="button"
              part="top"
              @click=${() => void host.applyGlide(host.scroller, 0)}
            >
              ↑ ${host.getText('top')}
            </button>`
          : nothing
      }
      <slot name="footer"></slot>
    </nav>`;
    return nav;
  }
}
