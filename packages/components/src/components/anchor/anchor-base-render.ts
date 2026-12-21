import type { WarAnchorEntry, WarAnchorItem } from './anchor-model.js';
import { html, nothing } from 'lit';
import { VIRTUAL_ROW } from './anchor-constants.js';
import { getAnchorHost } from './anchor-host.js';
import { AnchorBaseHandlers } from './anchor-base-handlers.js';

/** Row and list templates of the anchor. */
export abstract class AnchorBaseRender extends AnchorBaseHandlers {
  private getRow(entry: WarAnchorEntry, color: string): unknown {
    const host = getAnchorHost(this);
    const { item } = entry;
    const fold = host.collapsible && !!item.children?.length;
    const closed = host.folded.includes(item.id);
    return html`<li style=${`--_level:${entry.level}`}>
      ${fold ? this.renderFoldToggle(item, closed) : nothing}
      ${this.renderRowLink(entry, color)}
      ${this.renderRowExtras(item)}
    </li>`;
  }

  /** Expand or collapse button of a row with children. */
  private renderFoldToggle(item: WarAnchorItem, closed: boolean) {
    const host = getAnchorHost(this);
    return html`<button
      type="button"
      part="toggle"
      aria-expanded=${String(!closed)}
      aria-label=${host.getText('expand', { label: item.label })}
      @click=${() => {
        host.folded = closed
          ? host.folded.filter((id) => id !== item.id)
          : [...host.folded, item.id];
      }}
    >
      ${closed ? '▸' : '▾'}
    </button>`;
  }

  /** Link of a row with its icon, label, badge and meta. */
  private renderRowLink(entry: WarAnchorEntry, color: string) {
    const host = getAnchorHost(this);
    const { item } = entry;
    const href = item.href ?? `#${item.id}`;
    const safe = /^\s*(javascript|data|vbscript):/i.test(href) ? '#' : href;
    const active = host.values.includes(item.id) || host.value === item.id;
    const meta = host.getMeta(item);
    return html`
      <a
        part="link"
        data-id=${item.id}
        href=${item.disabled ? nothing : safe}
        tabindex=${item.disabled ? '0' : nothing}
        role=${item.disabled ? 'link' : nothing}
        target=${item.external ? '_blank' : nothing}
        rel=${item.external ? 'noopener noreferrer' : nothing}
        aria-current=${active ? 'location' : nothing}
        aria-disabled=${item.disabled ? 'true' : nothing}
        aria-posinset=${entry.position}
        aria-setsize=${entry.size}
        ?data-read=${host.read.has(item.id)}
        @click=${(event: MouseEvent) => host.applyFollow(event, item, href)}
      >
        ${
          item.icon
            ? html`<span aria-hidden="true" style=${color}>${item.icon}</span>`
            : nothing
        }
        <bdi>${item.label}</bdi>
        ${item.badge ? html`<span part="badge">${item.badge}</span>` : nothing}
        ${meta ? html`<span part="meta">${meta}</span>` : nothing}
        ${
          item.description
            ? html`<span part="description">${item.description}</span>`
            : nothing
        }
        ${item.external ? html`<span aria-hidden="true">↗</span>` : nothing}
      </a>
    `;
  }

  /** Copy button, tooltip and section progress of a row. */
  private renderRowExtras(item: WarAnchorItem) {
    const host = getAnchorHost(this);
    return html`
      ${
        host.copyLink && !item.external
          ? html`<button
              type="button"
              part="copy"
              aria-label=${host.getText('copy', { label: item.label })}
              @click=${() => void this.copy(item.id)}
            >
              ⧉
            </button>`
          : nothing
      }
      ${
        item.tooltip
          ? html`<span part="tooltip" role="tooltip">${item.tooltip}</span>`
          : nothing
      }
      ${
        host.sectionProgress && host.value === item.id
          ? html`<span
              part="section-progress"
              style=${`inline-size:calc((100% - var(--war-space-md, 1rem)) * ${host.sectionRatio})`}
            ></span>`
          : nothing
      }
    `;
  }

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

  /** Palette color of each entry, by top-level group. */
  private getColorEntries(entries: WarAnchorEntry[]): Map<string, string> {
    const host = getAnchorHost(this);
    const colorOf = new Map<string, string>();
    let group = -1;
    for (const entry of entries) {
      if (entry.level === 1) group++;
      if (host.palette?.length)
        colorOf.set(
          entry.item.id,
          `color:${host.palette[group % host.palette.length]}`,
        );
    }
    return colorOf;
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
        ? html`<div part="loading" role="status">${host.getText('loading')}</div>`
        : !total
          ? html`<div part="empty">
              <slot name="empty"
                >${host.emptyContent || host.getText('empty')}</slot
              >
            </div>`
          : this.renderList(entries);
    return body;
  }

  /** The list, windowed when `virtual` is set. */
  private renderList(entries: WarAnchorEntry[]) {
    const host = getAnchorHost(this);
    const colorOf = this.getColorEntries(entries);
    const total = entries.length;
    // Only the rows in view of a very long list are in the DOM.
    const start = host.virtual
      ? Math.max(0, Math.floor(host.listScroll / VIRTUAL_ROW) - 5)
      : 0;
    const shown = host.virtual ? entries.slice(start, start + 30) : entries;
    return html`<ul
              part="list"
              style=${host.virtual ? 'max-block-size:var(--war-anchor-max-height,15rem)' : nothing}
              @scroll=${(event: Event) => {
                if (host.virtual)
                  host.listScroll = (event.target as HTMLElement).scrollTop;
              }}
            >
              ${
                start
                  ? html`<li
                      role="presentation"
                      style=${`min-block-size:${start * VIRTUAL_ROW}px`}
                    ></li>`
                  : nothing
              }
              ${shown.map((entry) =>
                this.getRow(entry, colorOf.get(entry.item.id) ?? ''),
              )}
              ${
                host.virtual && start + shown.length < total
                  ? html`<li
                      role="presentation"
                      style=${`min-block-size:${(total - start - shown.length) * VIRTUAL_ROW}px`}
                    ></li>`
                  : nothing
              }
            </ul>`;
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
