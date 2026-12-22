import { html } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/command-palette';
import {
  defineFeatures,
  loadFeature,
  renderFeature,
} from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  getEventShortcut,
  parseShortcutId,
} from '../../controllers/keyboard-shortcut.js';
import { isApplePlatform } from '../../controllers/platform.js';
import { commandPaletteStyles } from './command-palette-styles.js';
import type {
  WarCommandItem,
  WarCommandProvider,
} from './command-palette-types.js';

registerMessages('commandPalette', 'en', en);

export type * from './command-palette-types.js';

/**
 * Modal search over commands and pages, opened with Ctrl/Cmd+K, a button or
 * code. An element slotted as `icon-{id}` is the icon of the item with that
 * `id`. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-command-palette
 *
 * @slot trigger - A button that opens the palette.
 * @csspart dialog - Native dialog; `::part(dialog)::backdrop` styles the dimming.
 * @csspart input - Search box.
 * @csspart listbox - Result list.
 * @csspart group - One group of results.
 * @csspart group-label - Heading of a group.
 * @csspart option - One result (also `active`).
 * @csspart icon - Icon of a result.
 * @csspart title - Title of a result.
 * @csspart description - Secondary text of a result.
 * @csspart status - Loading and empty messages.
 * @csspart error - Error message.
 * @csspart retry - Retry button.
 * @fires {CustomEvent<WarCommandSelectDetail>} war-select - Cancelable; an item was chosen. Canceling keeps the palette open and follows no link.
 * @fires {CustomEvent<{open: boolean}>} war-open-change - The user opened or closed the palette.
 * @fires {CustomEvent<{anchor: HTMLElement}>} war-open - The palette is shown.
 * @fires {CustomEvent<{reason: string}>} war-before-close - Cancelable; Escape or a click outside is about to close it.
 * @fires {CustomEvent<{reason: string}>} war-close - The palette was closed.
 */
export class WarCommandPalette extends WarElement {
  static override styles = [WarElement.styles, commandPaletteStyles];

  static override features = defineFeatures({
    palette: {
      props: { open: false },
      load: () => import('./features/palette.js'),
    },
  });

  static override properties = {
    open: { type: Boolean, reflect: true },
    items: { attribute: false },
    provider: { attribute: false },
    shortcut: { type: String },
    label: { type: String },
    placeholder: { type: String },
    hasFailed: { state: true },
  };

  declare open: boolean;
  /** Items filtered by the typed text; not used when `provider` is set. */
  declare items: readonly WarCommandItem[];
  declare provider: WarCommandProvider | null;
  /** Key combination that opens the palette; an empty string turns it off. */
  declare shortcut: string;
  /** Accessible name of the palette. */
  declare label: string;
  declare placeholder: string;
  declare protected hasFailed: boolean;

  constructor() {
    super();
    this.open = false;
    this.items = [];
    this.provider = null;
    this.shortcut = 'mod+k';
    this.label = '';
    this.placeholder = '';
    this.hasFailed = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const document = this.ownerDocument;
    document.addEventListener('keydown', this.#handleShortcut);
    this.disposables.add(() =>
      document.removeEventListener('keydown', this.#handleShortcut),
    );
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.open = false;
    this.renderRoot.querySelector('dialog')?.close?.();
  }

  /** Opens the palette. */
  show(): void {
    this.open = true;
    this.#openDialog();
  }

  /** Closes the palette and gives focus back. */
  hide(): void {
    this.open = false;
    this.#closeDialog();
  }

  /** Shows the dialog at once, so that nothing typed is lost while code loads. */
  #openDialog(): void {
    const dialog = this.renderRoot?.querySelector('dialog');
    if (!dialog || dialog.open || !this.isConnected) return;
    dialog.hidden = false;
    dialog.showModal?.();
    dialog.querySelector('input')!.focus();
    void this.#loadPalette();
  }

  /** Closes the dialog, empties the search box and restores focus. */
  #closeDialog(): void {
    const dialog = this.renderRoot?.querySelector('dialog');
    if (!dialog) return;
    const input = dialog.querySelector('input')!;
    input.value = '';
    if (!dialog.open) return;
    dialog.close();
  }

  /** Loads the search and the list; a failure shows the retry message. */
  async #loadPalette(): Promise<void> {
    this.hasFailed = false;
    this.hasFailed = !(await loadFeature(this, 'palette'));
  }

  /** Opens or closes for the user, and says so. */
  #setUserOpen(open: boolean): void {
    if (open) this.show();
    else this.hide();
    this.emit('open-change', { open });
  }

  readonly #handleShortcut = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing || !this.shortcut) return;
    const apple = isApplePlatform(navigator.platform);
    if (getEventShortcut(event) !== parseShortcutId(this.shortcut, apple))
      return;
    event.preventDefault();
    if (!this.open) this.#setUserOpen(true);
    else this.renderRoot.querySelector('input')?.focus();
  };

  /** Keeps keys inside the palette away from the page and outer dialogs. */
  #handleKeydown(event: KeyboardEvent): void {
    this.#handleShortcut(event);
    event.stopPropagation();
  }

  /** The browser or the overlay closed the dialog: the user dismissed it. */
  #handleClose(event: Event): void {
    if ((event.target as HTMLDialogElement).open || !this.open) return;
    this.#setUserOpen(false);
  }

  override updated(changed: Map<string, unknown>): void {
    // Only on a change: the overlay asks for an update while it is closing,
    // before the dialog's `close` event has set `open` back to false.
    if (changed.has('open')) {
      if (this.open) this.#openDialog();
      else this.#closeDialog();
    }
    super.updated(changed);
  }

  override render() {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    const text = (key: string) => lookupMessage(key, locale);
    return html`<slot
        name="trigger"
        @click=${() => this.#setUserOpen(true)}
      ></slot>
      <dialog
        part="dialog"
        aria-label=${this.label || text('commandPaletteLabel')}
        @keydown=${this.#handleKeydown}
        @close=${this.#handleClose}
      >
        <input
          part="input"
          type="text"
          role="combobox"
          aria-label=${this.label || text('commandPaletteLabel')}
          aria-autocomplete="list"
          aria-controls="listbox"
          aria-expanded="false"
          autocomplete="off"
          spellcheck="false"
          enterkeyhint="go"
          placeholder=${this.placeholder || text('commandPalettePlaceholder')}
        />
        ${
          this.hasFailed
            ? html`<div part="error" role="alert">
                ${text('commandPaletteLoadError')}<br />
                <button part="retry" type="button" @click=${this.#loadPalette}>
                  ${text('commandPaletteRetry')}
                </button>
              </div>`
            : this.feature('palette')
              ? renderFeature(this, 'palette', [locale])
              : html`<div part="status" role="status">
                  ${text('commandPaletteLoading')}
                </div>`
        }
      </dialog>`;
  }
}

defineWarElement('command-palette', WarCommandPalette);

declare global {
  interface HTMLElementTagNameMap {
    'war-command-palette': WarCommandPalette;
  }
}
