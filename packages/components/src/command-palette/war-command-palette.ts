import { css, html, type PropertyValues } from 'lit';
import { WarElement } from '../base/war-element.js';
import { FocusRestoreController } from '../controllers/focus-restore.js';
import { lockScroll } from '../controllers/overlay/scroll-lock.js';
import {
  resolvePlatform,
  type WarPlatformOverride,
} from '../controllers/platform.js';
import {
  compileHotkeys,
  matchesHotkey,
  type CompiledHotkey,
} from './hotkey.js';
import {
  OpenState,
  type OpenChangeDetail,
  type OpenChangeReason,
} from './open-state.js';
import { Visibility } from './visibility.js';

function warnDev(message: string): void {
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
    .process?.env;
  if (env?.NODE_ENV !== 'production')
    console.warn(`[WarUI] WarCommandPalette: ${message}`);
}

/**
 * Command palette shell: global hotkeys, imperative control and controlled or
 * uncontrolled open state. Slotted content is rendered inside the modal dialog.
 *
 * Imperative methods are show(), close(), toggle() and isOpen(). The opener is
 * named show() because `open` is the controlled property, as on <dialog>.
 *
 * @fires war-open-change - detail: { open: boolean, reason: 'hotkey' | 'api' | 'escape' }
 * @slot - Palette content shown below the search input.
 */
export class WarCommandPalette extends WarElement {
  static override styles = [
    WarElement.styles,
    css`
      dialog {
        width: min(36rem, calc(100vw - 2rem));
        margin: 10vh auto auto;
        padding: 0.75rem;
        border: 1px solid var(--war-color-outline, currentColor);
        border-radius: 0.5rem;
        background: var(--war-color-surface, Canvas);
        color: var(--war-color-on-surface, CanvasText);
        opacity: 0;
        transform: translateY(-0.5rem);
        transition:
          opacity var(--war-command-palette-duration, 150ms) ease,
          transform var(--war-command-palette-duration, 150ms) ease;
      }
      dialog[data-state='opening'],
      dialog[data-state='open'] {
        opacity: 1;
        transform: none;
      }
      @starting-style {
        dialog[data-state='opening'] {
          opacity: 0;
          transform: translateY(-0.5rem);
        }
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 0.4);
      }
      input {
        width: 100%;
        font: inherit;
      }
    `,
  ];

  static override properties = {
    open: { type: Boolean },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    hotkeys: { attribute: false },
    platform: { type: String },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    label: { type: String },
  };

  /** Controlled open state. Leave undefined for uncontrolled mode. */
  declare open: boolean | undefined;
  /** Initial state in uncontrolled mode. Ignored when `open` is provided. */
  declare defaultOpen: boolean;
  /** Global shortcuts that toggle the palette. An empty array disables them. */
  declare hotkeys: readonly string[];
  /** Platform used to resolve Mod and key glyphs. */
  declare platform: WarPlatformOverride;
  /** Open and close transition duration in milliseconds. */
  declare animationDuration: number;
  /** Accessible name of the dialog. */
  declare label: string;

  private readonly restore = new FocusRestoreController(this);
  private readonly visibility = new Visibility(
    () => this.effectiveDuration(),
    () => this.requestUpdate(),
  );
  private readonly state = new OpenState(
    this.visibility,
    (detail: OpenChangeDetail) => {
      this.emit('open-change', detail);
    },
    () => this.updateComplete,
  );
  private unlock?: () => void;
  private win?: Window;
  private detached = false;
  private cache?: {
    hotkeys: readonly string[];
    apple: boolean;
    compiled: CompiledHotkey[];
  };

  constructor() {
    super();
    this.defaultOpen = false;
    this.hotkeys = ['Mod+K'];
    this.platform = 'auto';
    this.animationDuration = 150;
    this.label = 'Command palette';
  }

  /** Opens the palette. Resolves after the open transition. */
  show(): Promise<void> {
    return this.invoke('show', true);
  }

  /** Closes the palette. Resolves after the close transition. */
  close(): Promise<void> {
    return this.invoke('close', false);
  }

  /** Opens a closed palette and closes an open one. */
  toggle(): Promise<void> {
    return this.invoke('toggle', undefined);
  }

  /** Returns the target state: true while opening or open. */
  isOpen(): boolean {
    return this.hasUpdated
      ? this.visibility.isOpen
      : (this.open ?? this.defaultOpen);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.detached = false;
    this.win = this.ownerDocument.defaultView ?? undefined;
    this.win?.addEventListener('keydown', this.onKeydown, true);
  }

  override disconnectedCallback(): void {
    this.win?.removeEventListener('keydown', this.onKeydown, true);
    this.win = undefined;
    this.detached = true;
    this.visibility.finish();
    this.closeDialog();
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (!this.hasUpdated) {
      if (this.open !== undefined && this.defaultOpen)
        warnDev('both `open` and `defaultOpen` were set; defaultOpen is ignored.');
      this.state.initialize(this.open, this.defaultOpen);
    } else if (changed.has('open')) {
      const switched = this.state.sync(this.open);
      if (switched)
        warnDev(
          `switched to ${switched} mode. Use either \`open\` or \`defaultOpen\` for the lifetime of the component.`,
        );
    }
  }

  protected override updated(): void {
    const dialog = this.dialog;
    if (!dialog) return;
    const visible = this.visibility.phase !== 'closed';
    if (visible && !dialog.open) {
      this.restore.capture();
      dialog.showModal();
      this.unlock = lockScroll(this.ownerDocument);
      this.renderRoot.querySelector<HTMLElement>('input')?.focus();
    } else if (!visible && dialog.open) {
      this.closeDialog();
      this.restore.restore();
    }
  }

  protected override render() {
    return html`<dialog
      part="dialog"
      aria-modal="true"
      aria-label=${this.label}
      data-state=${this.visibility.phase}
      style=${`--war-command-palette-duration:${this.effectiveDuration()}ms`}
      @cancel=${this.onCancel}
    >
      <input part="input" type="search" aria-label="Search commands" />
      <slot></slot>
    </dialog>`;
  }

  private get dialog(): HTMLDialogElement | null {
    return this.renderRoot?.querySelector('dialog') ?? null;
  }

  private effectiveDuration(): number {
    const reduced = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    return reduced || !Number.isFinite(this.animationDuration)
      ? 0
      : Math.max(0, this.animationDuration);
  }

  private closeDialog(): void {
    this.unlock?.();
    this.unlock = undefined;
    const dialog = this.dialog;
    if (dialog?.open) dialog.close();
  }

  private invoke(
    method: string,
    target: boolean | undefined,
  ): Promise<void> {
    if (this.detached)
      return Promise.reject(
        new Error(
          `WarCommandPalette: ${method}() was called after the element was removed from the document.`,
        ),
      );
    // Before the first render the call waits for the component to mount.
    if (!this.hasUpdated)
      return this.updateComplete.then(() => this.invoke(method, target));
    return this.state.request(target ?? !this.visibility.isOpen, 'api');
  }

  private request(open: boolean, reason: OpenChangeReason): void {
    void this.state.request(open, reason);
  }

  private compiled(): CompiledHotkey[] {
    const apple =
      resolvePlatform(this.platform, this.ownerDocument.defaultView) === 'mac';
    if (
      !this.cache ||
      this.cache.hotkeys !== this.hotkeys ||
      this.cache.apple !== apple
    ) {
      this.cache = {
        hotkeys: this.hotkeys,
        apple,
        compiled: compileHotkeys(this.hotkeys, apple, (shortcut) =>
          warnDev(`ignoring invalid hotkey "${shortcut}".`),
        ),
      };
    }
    return this.cache.compiled;
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return;
    if (!matchesHotkey(event, this.compiled())) return;
    event.preventDefault();
    // Auto-repeat is consumed but must not toggle again.
    if (event.repeat) return;
    this.request(!this.visibility.isOpen, 'hotkey');
  };

  private readonly onCancel = (event: Event): void => {
    event.preventDefault();
    this.request(false, 'escape');
  };
}