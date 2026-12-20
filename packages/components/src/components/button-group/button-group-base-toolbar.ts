import {
  type ToolbarGroupMetric,
  evaluateToolbarGroups,
  type WarButtonGroupInteractionKind,
} from './button-group-toolbar.js';
import { states } from './button-group-theme-sync.js';
import { rovingElements } from './button-group-options-range.js';
import {
  getButtonGroupElement,
  getButtonGroupHost,
} from './button-group-host.js';
import { isElementDisabled, focusElement, syncRoving, emitInteraction, onGroupKeyDown } from './button-group-roving-keyboard.js';
import { triggerShortcutButton } from './button-group-focus-recovery.js';
import { onMenuSlot, onContent, text, ownText, renderTrigger } from './button-group-slot-content.js';
import { handleArrowKey } from './button-group-roving-keyboard.js';
import type { WarButtonGroupMenu } from './button-group-types.js';
import type { WarButtonGroup } from './war-button-group.js';
import { ButtonGroupActionsBase } from './button-group-base-actions.js';

/** Holds the toolbar collapse, roving focus, keyboard and shortcut handling of the button group. */
export class ButtonGroupToolbarBase extends ButtonGroupActionsBase {
  protected evaluateToolbarCollapse(width: number): void {
    if (!this.toolbar || width <= 0) return;
    const parent = this.parentElement;
    const siblings = parent
      ? [...parent.children].filter(
          (el): el is WarButtonGroup =>
            el.localName === 'war-button-group' && el.hasAttribute('toolbar'),
        )
      : [getButtonGroupElement(this)];
    const groups =
      siblings.length > 1 ? siblings : [getButtonGroupElement(this)];

    const metrics: ToolbarGroupMetric[] = groups.map((group, idx) => ({
      id: group.id || `group-${idx}`,
      width:
        group.getBoundingClientRect().width ||
        getButtonGroupHost(group).buttons().length * 64 ||
        120,
      priority: group.toolbarPriority,
    }));

    const available =
      groups.length > 1 && parent
        ? parent.getBoundingClientRect().width || width
        : width;

    const states = evaluateToolbarGroups(metrics, available, this.toolbarRules);
    const myId =
      this.id || `group-${groups.indexOf(getButtonGroupElement(this))}`;
    const nextState = states.get(myId) ?? 'expanded';
    const collapsedGroups = [...states.entries()]
      .filter(([, s]) => s !== 'expanded')
      .map(([id]) => id);

    if (nextState !== this.toolbarState) {
      this.toolbarState = nextState;
      this.setAttribute('data-toolbar-state', nextState);
      if (nextState === 'collapsed' && this.overflow === 'none') {
        this.overflow = 'menu';
      }
      this.emit('button-group-toolbar-collapse', {
        state: nextState,
        collapsedGroups,
        availableWidth: available,
      });
    }
  }

  protected rovingElements(): HTMLElement[] {
    return rovingElements(getButtonGroupHost(this));
  }

  protected isElementDisabled(el: HTMLElement): boolean {
    return isElementDisabled(getButtonGroupHost(this), el);
  }

  protected focusElement(
    el: HTMLElement | null | undefined,
    options?: FocusOptions,
  ): void {
    focusElement(getButtonGroupHost(this), el, options);
  }

  protected syncRoving(): void {
    syncRoving(getButtonGroupHost(this));
  }

  protected emitInteraction(
    kind: WarButtonGroupInteractionKind,
    value: unknown,
    index: number,
    source: 'pointer' | 'keyboard' | 'api',
    redacted = false,
  ): void {
    emitInteraction(
      getButtonGroupHost(this),
      kind,
      value,
      index,
      source,
      redacted,
    );
  }

  protected readonly onGroupKeyDown = (event: KeyboardEvent): void =>
    onGroupKeyDown(getButtonGroupHost(this), event);

  protected triggerShortcutButton(
    button: HTMLElement,
    index: number,
    combo: string,
    key: string,
    kind: 'shortcut' | 'typeahead',
  ): void {
    triggerShortcutButton(
      getButtonGroupHost(this),
      button,
      index,
      combo,
      key,
      kind,
    );
  }

  protected readonly onMenuSlot = (): void =>
    onMenuSlot(getButtonGroupHost(this));

  protected readonly onContent = (): void =>
    onContent(getButtonGroupHost(this));

  protected handleArrowKey(button: HTMLElement, event: KeyboardEvent): void {
    handleArrowKey(getButtonGroupHost(this), button, event);
  }

  protected text(button: HTMLElement): string {
    return text(getButtonGroupHost(this), button);
  }

  /** Text of a button without the badge and hidden hints the group adds. */
  protected ownText(button: HTMLElement): string {
    return ownText(getButtonGroupHost(this), button);
  }

  protected renderTrigger(
    kind: WarButtonGroupMenu,
    position: string,
    separate: boolean,
    idle: boolean,
  ) {
    return renderTrigger(
      getButtonGroupHost(this),
      kind,
      position,
      separate,
      idle,
    );
  }
}
