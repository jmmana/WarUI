import { toggleOutsideListener, handleLongPressStop, handleOutsidePointer, handleHostEnter, handleHostLeave, handleDrop, handlePointerEnter, handlePointerDown, handlePointerEnd } from './fab-pointer.js';
import { focus, handleBlur, handleHostFocusIn, handleHostFocusOut } from './fab-focus.js';
import { type WarFabKey } from './fab-types.js';
import { getKeymap, getKeyboardAlternatives, handleKeydown, handleHostKeydown } from './fab-keyboard.js';
import { getTooltipText, closeTooltip } from './fab-tooltip.js';
import { handleSlotChange } from './fab-slots.js';
import { FabActionsBase } from './fab-base-actions.js';
import { getFabHost } from './fab-host.js';

/** Holds the pointer, focus, keyboard, tooltip and slot handling of the FAB. */
export class FabInputBase extends FabActionsBase {
  private internals: ElementInternals | undefined;

  private isHovered = false;

  private isFocusedWithin = false;

  private longTimer: unknown;

  private showTimer: ReturnType<typeof setTimeout> | undefined;

  private pressTimer: ReturnType<typeof setTimeout> | undefined;

  private hideTimer: ReturnType<typeof setTimeout> | undefined;

  private isKeyIntent = false;

  private isSuppressFocusOpen = false;

  private pendingFocus: (() => HTMLElement | undefined) | undefined;

  private typeahead = '';

  private typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

  override disconnectedCallback(): void {
    const host = getFabHost(this);
    super.disconnectedCallback();
    toggleOutsideListener(getFabHost(this), false);
    handleLongPressStop(getFabHost(this));
    host.unwatchTheme?.();
    host.unwatchTheme = undefined;
    host.resizer?.disconnect();
    host.resizer = undefined;
    host.loadRun++;
    if (host.loading_ === 'pending') host.loading_ = 'idle';
  }

  override focus(options?: FocusOptions): void { focus(getFabHost(this), options); }

  override blur(): void { handleBlur(getFabHost(this)); }

  /** Every key the FAB responds to in its current configuration. */
  get keymap(): WarFabKey[] { return getKeymap(getFabHost(this)); }

  /** Each pointer gesture in use and its keyboard or button equivalent. */
  get keyboardAlternatives(): { gesture: string; alternative: string }[] { return getKeyboardAlternatives(getFabHost(this)); }

  private readonly handleOutsidePointer = (event: Event): void => handleOutsidePointer(getFabHost(this), event);

  private readonly handleHostEnter = (event: PointerEvent): void => handleHostEnter(getFabHost(this), event);

  private readonly handleHostLeave = (event: PointerEvent): void => handleHostLeave(getFabHost(this), event);

  private readonly handleHostFocusIn = (): void => handleHostFocusIn(getFabHost(this));

  private readonly handleHostFocusOut = (event: FocusEvent): void => handleHostFocusOut(getFabHost(this), event);

  private get tooltipText(): string { return getTooltipText(getFabHost(this)); }

  private readonly closeTooltip = (): void => closeTooltip(getFabHost(this));

  /** Releasing a held pointer over an action chooses it. */
  private readonly handleDrop = (event: PointerEvent): void => handleDrop(getFabHost(this), event);

  private readonly handlePointerEnter = (event: PointerEvent): void => handlePointerEnter(getFabHost(this), event);

  private readonly handlePointerDown = (event: PointerEvent): void => handlePointerDown(getFabHost(this), event);

  private readonly handlePointerEnd = (event: PointerEvent): void => handlePointerEnd(getFabHost(this), event);

  private readonly handleKeydown = (event: KeyboardEvent): void => handleKeydown(getFabHost(this), event);

  private readonly handleHostKeydown = (event: KeyboardEvent): void => handleHostKeydown(getFabHost(this), event);

  private readonly handleSlotChange = (event: Event): void => handleSlotChange(getFabHost(this), event);
}
