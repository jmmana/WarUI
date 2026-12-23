import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import type { PropertyValues } from 'lit';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type {
  WarAvatarErrorReason,
  WarAvatarFallbackKind,
  WarAvatarState,
} from './avatar-constants.js';
import type { ResolvedSprite, TeamTile } from './avatar-helpers.js';
import type { Snapshot } from './avatar-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarAvatar } from './war-avatar.js';

/** Private getters of WarAvatar. */
export interface AvatarHostGetters {
  readonly cleanName: string;
  readonly safeHref: string | undefined;
  readonly interaction: "button" | "link" | "static";
  readonly tipText: string;
  readonly focusableStatic: boolean;
  readonly rowMode: boolean;
  readonly hostRoleExternal: boolean;
  readonly badgeText: string;
  readonly ringKind: "solid" | "gradient" | undefined;
  readonly roleMark: "verified" | "staff" | "crown" | undefined;
  readonly roleMarkCorner: "top-start" | "top-end" | "bottom-start" | "bottom-end";
  readonly hasOverlay: boolean;
  readonly showsSilhouette: boolean;
  readonly accessibleName: string;
  readonly baseName: string;
}

/** Private methods of WarAvatar. */
export interface AvatarHostMethods {
  applyFailure(src: string, reason: WarAvatarErrorReason): void;
  applySource(src: string | undefined, srcset: string | undefined): void;
  willUpdate(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  getNow(): number;
  renderImage(): import("lit/directive.js").DirectiveResult<{ new (_partInfo: import("lit/directive.js").PartInfo): import("lit/directives/keyed.js").Keyed<import("lit").TemplateResult<1>>; prototype: import("lit/directives/keyed.js").Keyed<unknown>; }>;
  render(): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** Private fields of WarAvatar. */
export interface AvatarHostState {
  isSlottedMark: boolean;
  isSlottedOverlay: boolean;
  isSlottedTooltip: boolean;
  isSlottedEmpty: boolean;
  phase: WarAvatarState;
  resolvedSrc: string | undefined;
  attempt: number;
  isPlaceholderShown: boolean;
  failedTiles: ReadonlySet<number>;
  isTipOpen: boolean;
  isCustomSized: boolean;
  tiles: TeamTile[];
  activeSprite: ResolvedSprite | undefined;
  lastStatus: WarAvatarState;
  token: number;
  timer: number | undefined;
  pending: [string, unknown][];
  lastFallback: WarAvatarFallbackKind | undefined;
  isWarned: boolean;
  isTimerDirty: boolean;
  handledClicks: WeakSet<Event>;
  internals: ElementInternals | undefined;
  isThemeApplied: boolean;
  isDensityApplied: boolean;
  tipId: string;
  descId: string;
  keysId: string;
  tipTimer: number | undefined;
  live: LiveRegionController;
  avatarMessages: Messages;
  i18n: LocalizeController;
  lastLocale: string;
  announced: Snapshot | undefined;
  described: Snapshot | undefined;
  groupTimer: number | undefined;
  isHovered: boolean;
  isFocused: boolean;
  renderCount: number;
  renderStartedAt: number;
  handleCopyButtonClick: (event: Event) => void;
  handleSlot: (event: Event) => void;
  handlePointerEnter: (event: Event) => void;
  handleFocusIn: () => void;
  handlePointerLeave: () => void;
  handleFocusOut: () => void;
  handleKeydown: (event: KeyboardEvent) => void;
  handleClick: (event: MouseEvent) => void;
  handleLoad: (event: Event) => void;
  handleError: (event: Event) => void;
}

/** Private members of WarAvatar that the split files use. */
export interface AvatarInternals extends AvatarHostState, AvatarHostGetters, AvatarHostMethods {}

/** WarAvatar as the split files see it: its public members plus AvatarInternals. */
export type AvatarHost = Pick<WarAvatar, keyof WarAvatar> & AvatarInternals;

/** Gives the split files typed access to the element's private members. */
export function getAvatarHost(element: WarElement): AvatarHost {
  return element as unknown as AvatarHost;
}

/** Gives the split files the element as the full WarAvatar type. */
export function getAvatarElement(element: WarElement): WarAvatar {
  return element as unknown as WarAvatar;
}
