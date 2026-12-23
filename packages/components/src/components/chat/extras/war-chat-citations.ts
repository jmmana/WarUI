import { WarChatExtra, extraStyles } from './base.js';
import { css, html } from 'lit';

export interface WarChatCitationSource {
  id: string;
  title: string;
  url: string;
}


/**
 * Numbered source list that highlights the matching marker and back (CHAT-A08-F03).
 * Markers in the text are elements with `data-source="<id>"` inside `scope`.
 * @tag war-chat-citations
 * @attr scope - CSS selector of the text that holds the markers.
 * @fires war-chat-citation-focus - `detail: { id }`.
 * @csspart list - The ordered list.
 * @csspart item - One source.
 * @csspart marker - The number.
 */
export class WarChatCitations extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host {
        display: block;
      }
      ol {
        margin: 0;
        padding-inline-start: var(--war-space-lg, 1.5rem);
      }
      li[data-active] {
        background: var(--war-color-primary-container, var(--war-color-surface-variant));
        border-radius: var(--war-radius-sm, 0.375rem);
      }
      a {
        color: var(--war-color-primary);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    sources: { attribute: false },
    scope: { type: String },
    active: { state: true },
  };
  declare sources: WarChatCitationSource[];
  declare scope: string;
  declare active: string;

  constructor() {
    super();
    this.sources = [];
    this.scope = '';
    this.active = '';
  }

  private area(): Element | null {
    const root = this.getRootNode() as Document | ShadowRoot;
    return this.scope ? root.querySelector(this.scope) : null;
  }

  /** Highlights a source and the markers that cite it, or clears both with an empty id. */
  highlight(id: string): void {
    this.active = id;
    for (const m of this.area()?.querySelectorAll('[data-source]') ?? []) {
      if (id && m.getAttribute('data-source') === id) m.setAttribute('data-active', '');
      else m.removeAttribute('data-active');
    }
    if (id) this.emit('chat-citation-focus', { id });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const over = (e: Event) => {
      const id = (e.target as Element | null)?.closest?.('[data-source]')?.getAttribute('data-source');
      if (id) this.highlight(id);
    };
    const out = () => this.highlight('');
    queueMicrotask(() => {
      const area = this.area();
      area?.addEventListener('mouseover', over);
      area?.addEventListener('focusin', over);
      area?.addEventListener('mouseout', out);
      area?.addEventListener('focusout', out);
      this.disposables.add(() => {
        area?.removeEventListener('mouseover', over);
        area?.removeEventListener('focusin', over);
        area?.removeEventListener('mouseout', out);
        area?.removeEventListener('focusout', out);
      });
    });
  }

  protected override render() {
    return html`<ol part="list">
      ${this.sources.map(
        (s, i) => html`<li
          part="item"
          ?data-active=${this.active === s.id}
          @mouseenter=${() => this.highlight(s.id)}
          @mouseleave=${() => this.highlight('')}
          @focusin=${() => this.highlight(s.id)}
        >
          <span part="marker" class="sr-only">${i + 1}.</span>
          ${/^https?:/i.test(s.url)
            ? html`<a href=${s.url} rel="noopener noreferrer nofollow">${s.title}</a>`
            : s.title}
        </li>`,
      )}
    </ol>`;
  }
}
