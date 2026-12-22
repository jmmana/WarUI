import { type WarEmptyStatePreset } from './empty-state-types.js';
import { resolvedTheme } from './empty-state-content.js';
import { getEmptyStateHost } from './empty-state-host.js';
import { keymap, keyboardAlternatives } from './empty-state-constants.js';
import { changeSummary, describeChanges, describe, announce, syncAccessibility, captureFocus, releaseFocus, handleKey } from './empty-state-accessibility.js';
import './empty-state-locale.js';
import { WarElement } from '../../base/war-element.js';

/** Focus, keyboard and announcement behavior of the empty state. */
export class EmptyStateBaseAccessibility extends WarElement {
  protected loadingTimer?: () => void;

  protected retryTimer?: () => void;

  protected undoTimer?: () => void;

  protected readonly presetsByContext = new Map<string, WarEmptyStatePreset>();

  protected bindingTarget: Element | null = null;

  protected visible = false;

  /** Theme in effect: own theme, else the nearest `data-theme` region. @exception default-path */
  get resolvedTheme(): string | undefined { return resolvedTheme(getEmptyStateHost(this)); }

  /** Native keyboard behavior and the tooltip dismissal key, for help screens. */
  readonly keymap = keymap;

  /** Instructions for pointer-free alternatives to dropping files and hovering. */
  readonly keyboardAlternatives = keyboardAlternatives;

  protected tooltipHovered = false;

  protected tooltipFocused = false;

  protected syncObserver?: MutationObserver;

  protected referenceObserver?: MutationObserver;

  protected missingNameReported = false;

  protected focusBeforeUpdate: Element | null = null;

  protected focusedControl: Element | null = null;

  protected outsideFocus: HTMLElement | null = null;

  protected announcementTimer?: ReturnType<typeof setTimeout>;

  protected snapshot?: {
    title: string;
    message: string;
    illustration: string;
    actions: string;
  };

  protected summary = '';

  protected committedAnnouncement = '';

  /** Latest committed description of what changed. */
  get changeSummary(): string { return changeSummary(getEmptyStateHost(this)); }

  /** Read the latest change summary without moving focus. */
  describeChanges(): string { return describeChanges(getEmptyStateHost(this)); }

  /** Read the rendered illustration, copy and available controls as text. @exception default-path */
  describe(): string { return describe(getEmptyStateHost(this)); }

  /** Queue a polite message. The final message in a burst is spoken. */
  announce(message: string): void { announce(getEmptyStateHost(this), message); }

  /** Focus the message programmatically without adding another Tab stop. */
  override focus(options?: FocusOptions): void {
    const section = this.renderRoot?.querySelector<HTMLElement>('section');
    if (section) section.focus(options);
    else super.focus(options);
  }

  /** Runs the step. @exception default-path */
  protected readonly syncAccessibility = (): void => syncAccessibility(getEmptyStateHost(this));

  protected readonly captureFocus = (event: FocusEvent): void => captureFocus(getEmptyStateHost(this), event);

  protected readonly releaseFocus = (event: FocusEvent): void => releaseFocus(getEmptyStateHost(this), event);

  protected readonly handleKey = (event: KeyboardEvent): void => handleKey(getEmptyStateHost(this), event);

  /** Restore focus. @exception default-path */
  protected restoreFocus(old: Element | null): void {
    if (
      !old ||
      (getEmptyStateHost(this).canRender &&
        old.isConnected &&
        !old.closest(':disabled, [aria-disabled=true], [hidden]'))
    )
      return;
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    if (
      active &&
      active !== this &&
      active !== old &&
      active !== this.ownerDocument.body
    )
      return;
    this.focusedControl = null;
    if (getEmptyStateHost(this).canRender) {
      const video = this.renderRoot.querySelector<HTMLElement>('video');
      if (getEmptyStateHost(this).mediaOpen && old.matches('[data-tutorial]') && video)
        video.focus();
      else this.focus();
    } else if (this.outsideFocus?.isConnected) this.outsideFocus.focus();
    else if (!this.hidden) super.focus();
  }

  protected renderedLocale?: string;
}
