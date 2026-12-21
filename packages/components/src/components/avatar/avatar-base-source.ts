import { type TeamTile, type ResolvedSprite } from './avatar-helpers.js';
import { type WarAvatarState, type WarAvatarFallbackKind, type WarAvatarErrorReason } from './avatar-constants.js';
import { getState, isLoading, loadResolvedSource, applyRetry, applyFailure, applySource, handleLoad, handleError } from './avatar-image-source.js';
import { getAvatarHost } from './avatar-host.js';
import { getResolvedValue, getCleanName, getDisplayKind, getBaseName } from './avatar-initials.js';
import { getSafeHref } from './avatar-interaction.js';
import { type Display, type WarAvatarRing, type WarAvatarRoleMark, type WarAvatarCorner } from './avatar-types.js';
import { isRowMode } from './avatar-layout.js';
import { getBadgeText, getRingKind, getRoleMark, getRoleMarkCorner, hasOverlay, isSilhouetteShown } from './avatar-marks.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the image source loading, retry, name and initials resolution and the mark logic of the avatar. */
export class AvatarSourceBase extends WarElement {
  private isCustomSized = false;

  private tiles: TeamTile[] = [];

  private activeSprite: ResolvedSprite | undefined;

  private lastStatus: WarAvatarState = 'idle';

  private token = 0;

  private timer: ReturnType<typeof setTimeout> | undefined;

  private pending: Array<[string, unknown]> = [];

  private lastFallback: WarAvatarFallbackKind | undefined;

  private isWarned = false;

  private isTimerDirty = false;

  /** Current load state. */
  get state(): WarAvatarState { return getState(getAvatarHost(this)); }

  /** True while the image loads. */
  get loading(): boolean { return isLoading(getAvatarHost(this)); }

  /** The identifier used in events: `value`, or the name when no value is set. */
  get resolvedValue(): string { return getResolvedValue(getAvatarHost(this)); }

  private get cleanName(): string { return getCleanName(getAvatarHost(this)); }

  private get safeHref(): string | undefined { return getSafeHref(getAvatarHost(this)); }

  /** What is drawn: the image, the initials or a placeholder. */
  get display(): Display { return getDisplayKind(getAvatarHost(this)); }

  /**
   * Reloads the picture: clears the failure and resolver caches and starts
   * again. Safe at any time, also before the element is connected.
   */
  refresh(): void { loadResolvedSource(getAvatarHost(this)); }

  /** Retries a failed image (or resolver call), bypassing the failure cache. Same as {@link loadResolvedSource}. */
  retry(): void { applyRetry(getAvatarHost(this)); }

  private applyFailure(src: string, reason: WarAvatarErrorReason): void { applyFailure(getAvatarHost(this), src, reason); }

  private applySource(src: string | undefined, srcset: string | undefined): void { applySource(getAvatarHost(this), src, srcset); }

  /** True when a label or subtitle is shown beside the avatar. */
  private get rowMode(): boolean { return isRowMode(getAvatarHost(this)); }

  private get badgeText(): string { return getBadgeText(getAvatarHost(this)); }

  private get ringKind(): WarAvatarRing | undefined { return getRingKind(getAvatarHost(this)); }

  private get roleMark(): WarAvatarRoleMark | undefined { return getRoleMark(getAvatarHost(this)); }

  /** Where the role mark sits: it moves aside when the status uses its corner. */
  private get roleMarkCorner(): WarAvatarCorner { return getRoleMarkCorner(getAvatarHost(this)); }

  private get hasOverlay(): boolean { return hasOverlay(getAvatarHost(this)); }

  /** True when the silhouette placeholder is what the avatar shows. */
  private get showsSilhouette(): boolean { return isSilhouetteShown(getAvatarHost(this)); }

  /** Name without the decorations: `alt`, otherwise `name`; empty means decorative. */
  private get baseName(): string { return getBaseName(getAvatarHost(this)); }

  private readonly handleLoad = (event: Event): void => handleLoad(getAvatarHost(this), event);

  private readonly handleError = (event: Event): void => handleError(getAvatarHost(this), event);
}
