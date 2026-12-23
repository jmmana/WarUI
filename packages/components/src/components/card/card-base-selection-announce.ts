import { applyContentBinding, handlePending, emitAnnouncement } from './card-selection-announce.js';
import { getCardHost } from './card-host.js';
import { focusablesIn, nameOf } from './card-a11y.js';
import type { CardAccessibilitySnapshot } from './war-card.js';
import { CardRovingTabsBase } from './card-base-roving-tabs.js';
import { getWorking } from './card-input-events.js';

/** Holds the selection, favourite, focus rescue, announcement and accessibility snapshot handling of the card. */
export class CardSelectionAnnounceBase extends CardRovingTabsBase {

  /** Updates content properties in place (no remount); only changed values are assigned. Returns the names that changed. */
  bind(
    data: Readonly<Record<string, string | number | undefined>>,
    options: { replay?: boolean } = {},
  ): string[] {
    return applyContentBinding(getCardHost(this), data, options);
  }

  /** Keeps the card pending while `task` runs, whether it resolves or rejects. */
  async runPending<T>(task: () => Promise<T>): Promise<T> {
    return handlePending<T>(getCardHost(this), task);
  }

  /** Announces `text` in the live region; the first change is immediate, a burst keeps only its last message. */
  protected announce(text: string): void {
    emitAnnouncement(getCardHost(this), text);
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
      busy: getWorking(getCardHost(this)),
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
