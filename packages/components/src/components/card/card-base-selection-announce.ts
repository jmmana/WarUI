import { applyUserSelect, toggleFavourite, applyContentBinding, applyFlash, handlePending, setHostAttr, syncHost, hasOwnLabel, focusInside, focusBody, applyFocusRescue, syncFocusAfterExpand, emitAnnouncement } from './card-selection-announce.js';
import { getCardHost } from './card-host.js';
import { emitAnnouncementQueue, applyAnnouncementWrite } from './card-selection-announce.js';
import { emitChangeAnnouncement, applyActionTags } from './card-announce-format-menu.js';
import { focusablesIn, nameOf } from './card-a11y.js';
import type { CardAccessibilitySnapshot } from './war-card.js';
import { CardRovingTabsBase } from './card-base-roving-tabs.js';

/** Holds the selection, favourite, focus rescue, announcement and accessibility snapshot handling of the card. */
export class CardSelectionAnnounceBase extends CardRovingTabsBase {
  protected userSelect(next: boolean): void {
    applyUserSelect(getCardHost(this), next);
  }

  protected toggleFavourite(): void {
    toggleFavourite(getCardHost(this));
  }

  /** Updates content properties in place (no remount); only changed values are assigned. Returns the names that changed. */
  bind(
    data: Readonly<Record<string, string | number | undefined>>,
    options: { replay?: boolean } = {},
  ): string[] {
    return applyContentBinding(getCardHost(this), data, options);
  }

  protected flash(replay: boolean): void {
    applyFlash(getCardHost(this), replay);
  }

  /** Keeps the card pending while `task` runs, whether it resolves or rejects. */
  async runPending<T>(task: () => Promise<T>): Promise<T> {
    return handlePending<T>(getCardHost(this), task);
  }

  /** Writes a host attribute unless the author set their own; `undefined` removes what this card wrote. */
  protected setHostAttr(name: string, value: string | undefined): void {
    setHostAttr(getCardHost(this), name, value);
  }

  /** Puts role, state and name on the focusable host so focus announces the right control. */
  protected syncHost(): void {
    syncHost(getCardHost(this));
  }

  protected hasOwnLabel(): boolean {
    return hasOwnLabel(getCardHost(this));
  }

  protected focusInside(root: Element): boolean {
    return focusInside(getCardHost(this), root);
  }

  /** Moves focus into the freshly opened body: the first focusable element, else the body itself. */
  protected focusBody(): void {
    focusBody(getCardHost(this));
  }

  /** After a collapse: focus that sat in the hidden body goes to the expand control, else to the card. */
  protected rescueFocus(): void {
    applyFocusRescue(getCardHost(this));
  }

  protected syncFocusAfterExpand(): void {
    syncFocusAfterExpand(getCardHost(this));
  }

  /** Announces `text` in the live region; the first change is immediate, a burst keeps only its last message. */
  protected announce(text: string): void {
    emitAnnouncement(getCardHost(this), text);
  }

  protected drain(): void {
    emitAnnouncementQueue(getCardHost(this));
  }

  protected writeAnnouncement(text: string): void {
    applyAnnouncementWrite(getCardHost(this), text);
  }

  protected announceChange(changed: Map<PropertyKey, unknown>): void {
    emitChangeAnnouncement(getCardHost(this), changed);
  }

  /** Test ids: `<id>-<part>` on the internal parts and `<id>-<action>` on the actions; none on those when `WarCard.stripTestIds` is on (the host's own id stays). */
  protected tagActions(): void {
    applyActionTags(getCardHost(this));
  }

  /** A serialisable description of what assistive technology sees: role, name, state and focusable children. */
  getAccessibilitySnapshot(): CardAccessibilitySnapshot {
    const role = this.getAttribute('role') ?? 'article';
    const roots: Element[] = [];
    const slots = [...(this.shadowRoot?.querySelectorAll('slot') ?? [])].filter(
      (slot) => !slot.closest('[hidden],[inert]'),
    );
    for (const slot of slots)
      roots.push(...slot.assignedElements({ flatten: true }));
    const base = this.shadowRoot?.querySelector('[part~="base"]');
    const children = [
      ...(base ? focusablesIn([base]) : []),
      ...focusablesIn(roots),
    ];
    return {
      testId: this.getAttribute('data-testid'),
      role,
      name: this.getAttribute('aria-label') ?? this.hostA11y.name,
      disabled: this.disabled,
      selected: this.selectable || this.selected ? this.selected : null,
      checked: this.checkable || this.checked ? this.checked : null,
      expanded: this.collapsible ? this.expanded : null,
      busy: this.working,
      focusable:
        this.hasAttribute('tabindex') && this.tabIndex >= 0 && !this.disabled,
      tabIndex: this.hasAttribute('tabindex') ? this.tabIndex : null,
      focusableChildren: [...new Set(children)].map((node) => ({
        tag: node.localName,
        role: node.getAttribute('role'),
        name: nameOf(node),
        testId: node.getAttribute('data-testid'),
        tabIndex: node.tabIndex,
      })),
    };
  }
}
