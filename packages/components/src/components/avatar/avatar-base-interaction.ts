import { type WarAvatarKeyboardAlternative, type Snapshot } from './avatar-types.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { getInteractionKind, isMotionReduced, getComputedName, getKeymapHelp, getDescription, focus, isStaticFocusable, hasExternalRole, getAccessibleName } from './avatar-accessibility.js';
import { getAvatarHost } from './avatar-host.js';
import { getChangeSummary, getChangeDescription, emitAnnouncement } from './avatar-announcements.js';
import { handleCopyIdentity, handleCopyButtonClick, handleSlot, handleKeydown, handleClick } from './avatar-interaction.js';
import { getTipText, handlePointerEnter, handleFocusIn, handlePointerLeave, handleFocusOut } from './avatar-tooltip.js';
import { AvatarSourceBase } from './avatar-base-source.js';

let avatarId = 0;

/** Holds the pointer, keyboard, copy, tooltip, accessibility and announcement behavior of the avatar. */
export class AvatarInteractionBase extends AvatarSourceBase {

  private readonly handledClicks = new WeakSet<Event>();

  private internals: ElementInternals | undefined;

  private readonly tipId = `war-avatar-tip-${++avatarId}`;

  private readonly descId = `war-avatar-desc-${avatarId}`;

  private readonly keysId = `war-avatar-keys-${avatarId}`;

  private tipTimer: ReturnType<typeof setTimeout> | undefined;

  private readonly live = new LiveRegionController(this, { debounce: 0 });

  private lastLocale = '';

  private announced: Snapshot | undefined;

  private described: Snapshot | undefined;

  private groupTimer: ReturnType<typeof setTimeout> | undefined;

  private isHovered = false;

  private isFocused = false;

  private get interaction(): 'button' | 'link' | 'static' { return getInteractionKind(getAvatarHost(this)); }

  /** True when motion is reduced, by the attribute or by the system preference. */
  get reducedMotion(): boolean { return isMotionReduced(getAvatarHost(this)); }

  /** Computed accessible name: `accessible-label`, then `alt`, then `name`. */
  get computedName(): string { return getComputedName(getAvatarHost(this)); }

  /** Help text listing every key, for help screens. */
  get keymapHelp(): string { return getKeymapHelp(getAvatarHost(this)); }

  /** Summary of the image, initials and status as one readable text. */
  describe(): string { return getDescription(getAvatarHost(this)); }

  /** What changed since the last call to `describeChanges()` (or since the first render). */
  get changeSummary(): string { return getChangeSummary(getAvatarHost(this)); }

  /** Returns the change summary, announces it politely and starts a new baseline. */
  describeChanges(): string { return getChangeDescription(getAvatarHost(this)); }

  /** Sends a message through the polite live region (ignored when `announce-level` is `off`). */
  announce(message: string): void { emitAnnouncement(getAvatarHost(this), message); }

  /** Focuses the control; avatars that cannot take focus ignore the call. */
  override focus(options?: FocusOptions): void { focus(getAvatarHost(this), options); }

  /** Copies the configured identity value and announces success or failure. */
  async copyIdentity(): Promise<boolean> { return handleCopyIdentity(getAvatarHost(this)); }

  private readonly handleCopyButtonClick = (event: Event): void => handleCopyButtonClick(getAvatarHost(this), event);

  private get tipText(): string { return getTipText(getAvatarHost(this)); }

  /** A static avatar with a tooltip must be reachable by keyboard. */
  private get focusableStatic(): boolean { return isStaticFocusable(getAvatarHost(this)); }

  /** True when something else (such as a group) gave the host its own role. */
  private get hostRoleExternal(): boolean { return hasExternalRole(getAvatarHost(this)); }

  /**
   * Accessible name: the base name plus the information shown only visually
   * (status, badge, role mark, story ring).
   */
  private get accessibleName(): string { return getAccessibleName(getAvatarHost(this)); }

  private readonly handleSlot = (event: Event): void => handleSlot(getAvatarHost(this), event);

  private readonly handlePointerEnter = (event: Event): void => handlePointerEnter(getAvatarHost(this), event);

  private readonly handleFocusIn = (): void => handleFocusIn(getAvatarHost(this));

  private readonly handlePointerLeave = (): void => handlePointerLeave(getAvatarHost(this));

  private readonly handleFocusOut = (): void => handleFocusOut(getAvatarHost(this));

  private readonly handleKeydown = (event: KeyboardEvent): void => handleKeydown(getAvatarHost(this), event);

  /**
   * Handles a click once, whether it reaches the inner link or button first or
   * only the host (a programmatic `click()`, or a click on a static avatar).
   */
  private readonly handleClick = (event: MouseEvent): void => handleClick(getAvatarHost(this), event);
}
