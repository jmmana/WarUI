import {
  css,
  html,
  type PropertyDeclarations,
  type PropertyValues,
} from 'lit';
import { WarElement } from '../../base/war-element.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import {
  isApplePlatform,
  matchesHotkey,
  parseHotkey,
  type ParsedHotkey,
} from './hotkeys.js';

export type WarCommandPaletteOpenReason = 'hotkey' | 'escape' | 'api';

export interface WarCommandPaletteOpenChangeDetail {
  /** The requested open state. */
  open: boolean;
  reason: WarCommandPaletteOpenReason;
}

type Phase = 'closed' | 'opening' | 'open' | 'closing';

/**
 * Modal command palette shell: global hotkeys, imperative control and
 * controlled/uncontrolled open state.
 *
 * Because `open` is the controlled property, the imperative opener is named `show()`.
 */
export class WarCommandPalette extends WarElement {
  static override styles = [
    WarElement.styles,
    css`
      dialog {
        inline-size: min(36rem, calc(100% - 2rem));
        margin-block-start: 15vh;
        margin-inline: auto;
        padding: 0;
        border: 1px solid var(--war-color-border, currentcolor);
        border-radius: 8px;
        background: var(--war-color-surface, Canvas);
        color: var(--war-color-on-surface, CanvasText);
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 0.4);
      }
      dialog[data-phase='opening'] {
        animation: war-cp-in var(--war-command-palette-duration, 150ms) ease
          both;
      }
      dialog[data-phase='closing'] {
        animation: war-cp-out var(--war-command-palette-duration, 150ms) ease
          both;
      }
      input {
        inline-size: 100%;
        padding-block: 0.75rem;
        padding-inline: 1rem;
        border: 0;
        border-block-end: 1px solid var(--war-color-border, currentcolor);
        background: transparent;
        color: inherit;
        font: inherit;
      }
      @keyframes war-cp-in {
        from {
          opacity: 0;
          transform: translateY(-8px);
        }
      }
      @keyframes war-cp-out {
        to {
          opacity: 0;
          transform: translateY(-8px);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        dialog {
          animation-duration: 0s !important;
        }
      }
    `,
  ];

  static override properties: PropertyDeclarations = {
    open: { type: Boolean },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    hotkeys: { attribute: false },
    platform: { type: String },
    label: { type: String },
    searchLabel: { type: String, attribute: 'search-label' },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    phase: { state: true },
  };

  /** Controlled open state. Leave undefined for uncontrolled use. */
  declare open: boolean | undefined;
  /** Initial open state when uncontrolled. Ignored once `open` is provided. */
  declare defaultOpen: boolean;
  /** Global hotkeys. `Mod` is Meta on Apple platforms and Control elsewhere. An empty array disables them. */
  declare hotkeys: string[];
  /** Platform override, for example `mac` or `windows`. Empty means detect. */
  declare platform: string;
  declare label: string;
  declare searchLabel: string;
  /** Open and close animation duration in milliseconds. */
  declare animationDuration: number;
  declare protected phase: Phase;

  private internalOpen?: boolean;
  private shown = false;
  private wasControlled?: boolean;
  private hasBeenConnected = false;
  private parsed: ParsedHotkey[] = [];
  private timer?: ReturnType<typeof setTimeout>;
  private transitionId = 0;
  private pending: Promise<void> = Promise.resolve();
  private resolvePending?: () => void;
  private unlock?: () => void;
  private readonly focusRestore = new FocusRestoreController(this);

  constructor() {
    super();
    this.defaultOpen = false;
    this.hotkeys = ['Mod+K'];
    this.platform = '';
    this.label = 'Command palette';
    this.searchLabel = 'Search commands';
    this.animationDuration = 150;
    this.phase = 'closed';
  }

  /** Whether the palette is (or is becoming) open. */
  isOpen(): boolean {
    return this.openState;
  }

  /** Opens the palette. Resolves when the open transition finishes. */
  show(): Promise<void> {
    return this.change(true);
  }

  /** Closes the palette. Resolves when the close transition finishes. */
  close(): Promise<void> {
    return this.change(false);
  }

  /** Opens a closed palette and closes an open one. */
  toggle(): Promise<void> {
    return this.change(!this.openState);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.hasBeenConnected = true;
    const win = this.ownerDocument.defaultView;
    if (win) {
      win.addEventListener('keydown', this.onKeyDown, true);
      this.disposables.add(() =>
        win.removeEventListener('keydown', this.onKeyDown, true),
      );
    }
    this.disposables.add(() => this.teardown());
    if (this.hasUpdated) this.requestUpdate();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (!this.hasUpdated && this.internalOpen === undefined)
      this.internalOpen = this.defaultOpen;
    if (changed.has('hotkeys') || changed.has('platform') || !this.hasUpdated)
      this.parsed = this.parseHotkeys();

    const controlled = this.open != null;
    if (
      this.hasUpdated &&
      this.wasControlled !== undefined &&
      controlled !== this.wasControlled
    ) {
      console.warn(
        `WarCommandPalette: switched from ${this.wasControlled ? 'controlled' : 'uncontrolled'} to ${controlled ? 'controlled' : 'uncontrolled'}. Use one mode for the lifetime of the component.`,
      );
    }
    this.wasControlled = controlled;

    const target = this.openState;
    if (target !== this.shown) this.transition(target, !this.hasUpdated);
  }

  protected override updated(): void {
    const dialog = this.renderRoot.querySelector('dialog');
    if (!dialog || !this.isConnected) return;
    if (this.phase !== 'closed') {
      if (dialog.open) return;
      this.focusRestore.capture();
      this.unlock = lockScroll(this.ownerDocument);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      this.renderRoot.querySelector('input')?.focus();
    } else if (dialog.open) {
      this.closeDialog(dialog);
      this.focusRestore.restore();
    }
  }

  protected override render() {
    return html`<dialog
      role="dialog"
      aria-modal="true"
      aria-label=${this.label}
      data-phase=${this.phase}
      style=${`--war-command-palette-duration: ${this.effectiveDuration()}ms`}
      @cancel=${this.onCancel}
    >
      <input type="search" aria-label=${this.searchLabel} />
      <slot></slot>
    </dialog>`;
  }

  private get openState(): boolean {
    return this.open ?? this.internalOpen ?? this.defaultOpen;
  }

  private async change(next: boolean): Promise<void> {
    if (this.hasBeenConnected && !this.isConnected)
      throw new Error(
        'WarCommandPalette: cannot change visibility of a disconnected palette',
      );
    this.request(next, 'api');
    await this.updateComplete;
    return this.pending;
  }

  /** Emits a cancelable open-change and, when uncontrolled and not vetoed, applies it. */
  private request(next: boolean, reason: WarCommandPaletteOpenReason): void {
    if (next === this.openState) return;
    const detail: WarCommandPaletteOpenChangeDetail = { open: next, reason };
    if (!this.emit('open-change', detail, { cancelable: true })) return;
    if (this.open == null) {
      this.internalOpen = next;
      this.requestUpdate();
    }
  }

  private transition(next: boolean, immediate: boolean): void {
    this.shown = next;
    const id = ++this.transitionId;
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.settle();
    const ms = immediate ? 0 : this.effectiveDuration();
    if (ms <= 0) {
      this.phase = next ? 'open' : 'closed';
      return;
    }
    this.phase = next ? 'opening' : 'closing';
    this.pending = new Promise<void>((resolve) => {
      this.resolvePending = resolve;
    });
    this.timer = setTimeout(() => {
      if (id !== this.transitionId) return;
      this.timer = undefined;
      this.phase = next ? 'open' : 'closed';
      void this.updateComplete.then(() => {
        if (id === this.transitionId) this.settle();
      });
    }, ms);
  }

  private settle(): void {
    this.resolvePending?.();
    this.resolvePending = undefined;
  }

  private effectiveDuration(): number {
    const win = this.ownerDocument.defaultView;
    if (
      typeof win?.matchMedia === 'function' &&
      win.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return 0;
    return Math.max(0, Number(this.animationDuration) || 0);
  }

  private closeDialog(dialog: HTMLDialogElement): void {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    this.unlock?.();
    this.unlock = undefined;
  }

  private teardown(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.transitionId++;
    this.settle();
    const dialog = this.renderRoot.querySelector('dialog');
    if (dialog?.open) this.closeDialog(dialog);
    this.unlock?.();
    this.unlock = undefined;
    this.shown = false;
    this.phase = 'closed';
  }

  private parseHotkeys(): ParsedHotkey[] {
    const platform =
      this.platform ||
      this.ownerDocument.defaultView?.navigator.platform ||
      '';
    const apple = isApplePlatform(platform);
    const parsed: ParsedHotkey[] = [];
    for (const hotkey of this.hotkeys ?? []) {
      try {
        parsed.push(parseHotkey(hotkey, apple));
      } catch (error) {
        console.warn(`WarCommandPalette: ignoring invalid hotkey "${hotkey}"`, error);
      }
    }
    return parsed;
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return;
    if (event.key === 'Escape') {
      if (this.openState) {
        event.preventDefault();
        this.request(false, 'escape');
      }
      return;
    }
    if (!this.parsed.some((hotkey) => matchesHotkey(event, hotkey))) return;
    event.preventDefault();
    // Key auto-repeat is swallowed so holding the chord does not flicker the palette.
    if (event.repeat) return;
    this.request(!this.openState, 'hotkey');
  };

  private readonly onCancel = (event: Event): void => {
    event.preventDefault();
    this.request(false, 'escape');
  };
}