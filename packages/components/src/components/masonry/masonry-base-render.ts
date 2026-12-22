import type { WarMasonryItemData } from './masonry-types.js';
import { type TemplateResult, html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getMasonryHost } from './masonry-host.js';
import { MasonryBaseInteraction } from './masonry-base-interaction.js';

/** Default keys, data items and template of the masonry. */
export abstract class MasonryBaseRender extends MasonryBaseInteraction {
  protected override get defaultKeys(): Record<string, string> {
    const host = getMasonryHost(this);
    return {
      'Arrow keys': this.text('masonryKeyMove'),
      'Home / End': this.text('masonryKeyEnds'),
      ...(host.reorderable
        ? {
            Space: this.text('masonryKeyGrab'),
            'Ctrl+Arrow': this.text('masonryKeyShift'),
          }
        : {}),
    };
  }


  // ----------------------------------------------------------- render

  private dataItem(item: WarMasonryItemData): TemplateResult {
    const host = getMasonryHost(this);
    const key = String(item[host.itemKey]);
    return html`<div
      class="item"
      part="item"
      data-key=${key}
      ?data-pending=${item.pending}
      aria-busy=${item.pending ? 'true' : 'false'}
      data-group=${String(item.group ?? '')}
    >
      ${
        host.renderItem
          ? host.renderItem(item)
          : html`<strong>${this.isolate(item.title ?? key)}</strong>${
                item.body ? html`<p>${this.isolate(item.body)}</p>` : nothing
              }`
      }
    </div>`;
  }


  /** Render, run by the default mount. @exception default-path */
  protected override render(): TemplateResult {
    const host = getMasonryHost(this);
    const empty = !host.slotted().length && !host.items.length;
    const status =
      this.error || this.loading || empty ? this.renderStatus(empty) : null;
    return this.kit(
      html`${
          host.skipLink
            ? html`<a
                class="skip"
                href="#after"
                @click=${(event: Event) => {
                  event.preventDefault();
                  this.renderRoot.querySelector<HTMLElement>('#after')?.focus();
                }}
                >${host.skipLinkLabel}</a
              >`
            : nothing
        }
        <div
          class="container"
          part="container"
          role="list"
          aria-label=${this.label || this.text('masonryLabel')}
          aria-describedby=${host.reorderable ? 'instructions' : nothing}
          aria-busy=${this.loading ? 'true' : 'false'}
        >
          ${status ?? nothing}<slot
            @slotchange=${() => {
              host.watch();
              host.schedule();
            }}
          ></slot
          >${repeat(
            host.items,
            (item) => String(item[host.itemKey]),
            (item) => this.dataItem(item),
          )}
        </div>
        ${
          host.reorderable
            ? html`<p id="instructions" class="sr-only" hidden>
                ${host.reorderInstructions || this.text('masonryInstructions')}
              </p>`
            : nothing
        }
        ${host.skipLink ? html`<span id="after" tabindex="-1"></span>` : nothing}
        ${this.renderExtras()}`,
    );
  }


  /** First updated, run by the default mount. @exception default-path */
  protected override firstUpdated(): void {
    const host = getMasonryHost(this);
    host.watch();
    host.schedule();
  }


  /** Bind, run by the default mount. @exception default-path */
  private bind(): void {
    const host = getMasonryHost(this);
    const nodes = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('.item'),
    );
    host.payload = new Map();
    nodes.forEach((node, index) => {
      const data = host.items[index];
      if (data) host.payload.set(node, data);
    });
    host.schedule();
  }
}
