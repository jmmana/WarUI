import { WarChatExtra, extraStyles } from './base.js';
import { nothing, html } from 'lit';
import { quoteText } from './core.js';
import { getSurfaceSelection } from '../../../functions/dom/get-surface-selection.js';

/**
 * Shows a Quote button next to a text selection made inside `target` (CHAT-A06-F09).
 * @tag war-chat-quote
 * @attr target - CSS selector (in the same root) of the area to watch.
 * @fires war-chat-quote - `detail: { text, markdown }`.
 * @csspart button - The quote button.
 */
export class WarChatQuote extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    target: { type: String },
    selected: { state: true },
  };
  declare target: string;
  declare selected: string;

  constructor() {
    super();
    this.target = '';
    this.selected = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    const handler = () => this.handleSelectionChange();
    doc.addEventListener('selectionchange', handler);
    this.disposables.add(() => doc.removeEventListener('selectionchange', handler));
  }

  /** Keeps the selected text of the target, or nothing when it is elsewhere. */
  private handleSelectionChange(): void {
    const root = this.getRootNode() as Document | ShadowRoot;
    // Inside a shadow root the document selection is retargeted to its host.
    const sel =
      (root as Partial<Document>).getSelection?.() ??
      this.ownerDocument.getSelection();
    const area = this.target ? root.querySelector(this.target) : null;
    const text = sel?.toString().trim() ?? '';
    // Safari shows the ends of a selection in a shadow root only this way.
    const anchor = getSurfaceSelection(root)?.anchorNode;
    const inside = !!area && !!anchor && area.contains(anchor);
    this.selected = inside ? text : '';
  }

  protected override render() {
    if (!this.selected) return nothing;
    return html`<button
      part="button"
      type="button"
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => {
        this.emit('chat-quote', {
          text: this.selected,
          markdown: quoteText(this.selected),
        });
        this.selected = '';
      }}
    >
      ${this.t.quote}
    </button>`;
  }
}
