import { css } from 'lit';
import type { WarSize } from '../../base/variants.js';
import { WAR_ICON_ANIMATIONS, LABEL_POSITIONS, MIRRORS, TYPES } from './icon-button-constants.js';

export type WarIconButtonSize = WarSize;

export type WarIconButtonLabelPosition = (typeof LABEL_POSITIONS)[number];

export type WarIconButtonMirror = (typeof MIRRORS)[number];

export type WarIconButtonAnimation = (typeof WAR_ICON_ANIMATIONS)[number];

export type WarIconButtonType = (typeof TYPES)[number];

/** Read-only: `idle` (no icon), `loading` (lazy or async), `ready`, or `fallback` (missing/invalid/failed). */
export type WarIconState = 'idle' | 'loading' | 'ready' | 'fallback';

export type WarIconErrorReason = 'not-found' | 'invalid' | 'load-failed';

export interface WarIconButtonErrorDetail {
  reason: WarIconErrorReason;
  icon: string;
}

export type IconView =
  | { state: 'idle' | 'loading' | 'fallback' }
  | { state: 'ready'; node: Element }
  | { state: 'ready'; font: string; css?: string; owner: object }
  | { state: 'ready'; sprite: string }
  | { state: 'ready'; url: string };
