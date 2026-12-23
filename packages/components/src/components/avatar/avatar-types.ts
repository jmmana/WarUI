import type { WarAvatarKind } from './avatar-helpers.js';
import { AVATAR_RINGS, AVATAR_CORNERS, AVATAR_CASES, AVATAR_FITS, AVATAR_PADDINGS, PRESENCE, ROLE_MARKS, type WarAvatarState, type WarAvatarFallbackKind, type WarAvatarErrorReason, type WarAvatarStatus } from './avatar-constants.js';

/** A pointer action and the keyboard path that does the same. */
export interface WarAvatarKeyboardAlternative {
  pointer: 'click' | 'hover';
  keys: readonly string[];
  label: string;
}

export type WarAvatarRing = (typeof AVATAR_RINGS)[number];

export type WarAvatarCorner = (typeof AVATAR_CORNERS)[number];

export type WarAvatarInitialsCase = (typeof AVATAR_CASES)[number];

export type WarAvatarFit = (typeof AVATAR_FITS)[number];

export type WarAvatarPadding = (typeof AVATAR_PADDINGS)[number];

export type WarAvatarPresence = keyof typeof PRESENCE;

export type WarAvatarRoleMark = keyof typeof ROLE_MARKS;

export type WarAvatarFontScale = 'sm' | 'md' | 'lg';

export interface WarAvatarErrorDetail {
  src: string;
  reason: WarAvatarErrorReason;
}

export interface WarAvatarLoadDetail {
  src: string;
}

export interface WarAvatarFallbackDetail {
  kind: WarAvatarFallbackKind;
}

export interface WarAvatarStatusChangeDetail {
  state: WarAvatarState;
  previous: WarAvatarState;
}

/** Detail of `war-click`. */
export interface WarAvatarClickDetail {
  value: string;
  name: string;
  kind: WarAvatarKind;
  href: string | undefined;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/** Detail of `war-select`. */
export interface WarAvatarSelectDetail {
  value: string;
  name: string;
  selected: boolean;
}

/** Result of the optional identity copy action. */
export interface WarAvatarCopyDetail {
  value: string;
  copied: boolean;
}

/** Opt-in render diagnostic emitted after an avatar update completes. */
export interface WarAvatarPerformanceDetail {
  duration: number;
  budget: number;
  withinBudget: boolean;
  renderCount: number;
}

/** Typed payloads of every event of `war-avatar`. */
export interface WarAvatarEventMap {
  'war-load': CustomEvent<WarAvatarLoadDetail>;
  'war-error': CustomEvent<WarAvatarErrorDetail>;
  'war-fallback': CustomEvent<WarAvatarFallbackDetail>;
  'war-status-change': CustomEvent<WarAvatarStatusChangeDetail>;
  'war-click': CustomEvent<WarAvatarClickDetail>;
  'war-select': CustomEvent<WarAvatarSelectDetail>;
  'war-copy': CustomEvent<WarAvatarCopyDetail>;
  'war-perf': CustomEvent<WarAvatarPerformanceDetail>;
}

export type Display = 'image' | 'initials' | 'placeholder';

export interface Snapshot {
  name: string;
  display: Display;
  initials: string;
  status: WarAvatarStatus | undefined;
  selected: boolean;
}
