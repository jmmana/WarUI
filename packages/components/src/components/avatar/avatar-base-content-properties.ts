import type { PropertyDeclarations } from 'lit';
import { type WarAvatarTheme, type WarAvatarDensity, type WarAvatarColorScale } from './avatar-theme.js';
import { type WarAvatarFontScale } from './avatar-types.js';
import { type WarAvatarResolver, type WarAvatarNameRules, type WarAvatarMember, type WarAvatarSprite } from './avatar-helpers.js';
import { type WarAvatarShape } from './avatar-constants.js';
import { AvatarInteractionPropertiesBase } from './avatar-base-interaction-properties.js';

/**
 * Declares the source, name, size, shape, ring, badge and layout properties of the avatar.
 * @prop {WarAvatarNameRules} nameRules - Rules for particles, prefixes and hyphens used to derive initials.
 * @prop {WarAvatarMember[]} members - Team avatar: a collage of up to four tiles (more than four show `+N`). Takes precedence over `src`.
 * @prop {WarAvatarSprite} sprite - Sprite sheet `{ src, columns, rows }`; one request serves many avatars. Used when `src` and `srcset` are empty.
 */
export class AvatarContentPropertiesBase extends AvatarInteractionPropertiesBase {
  static override properties: PropertyDeclarations = {
    src: { reflect: true },
    alt: { reflect: true },
    name: { reflect: true },
    perf: { type: Boolean, reflect: true },
    renderBudget: { type: Number, attribute: 'render-budget', reflect: true },
    testId: { attribute: 'test-id', reflect: true },
    testClock: { attribute: false },
    locale: { reflect: true },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    numberFormat: { attribute: false },
    messages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lastSeen: { attribute: 'last-seen', reflect: true },
    copyValue: { attribute: 'copy-value', reflect: true },
    value: { reflect: true },
    initials: { reflect: true },
    fallbackIcon: { attribute: 'fallback-icon', reflect: true },
    placeholder: { reflect: true },
    placeholderDelay: { type: Number, attribute: 'placeholder-delay' },
    srcset: { reflect: true },
    sizes: { reflect: true },
    lazy: { type: Boolean, reflect: true },
    colorFromName: {
      type: Boolean,
      attribute: 'color-from-name',
      reflect: true,
    },
    palette: { attribute: false },
    theme: { reflect: true },
    density: { reflect: true },
    colorScale: { attribute: 'color-scale', reflect: true },
    fontScale: { attribute: 'font-scale', reflect: true },
    resolver: { attribute: false },
    identity: { reflect: true },
    focalPoint: { attribute: 'focal-point', reflect: true },
    crossOrigin: { attribute: 'cross-origin', reflect: true },
    referrerPolicy: { attribute: 'referrer-policy', reflect: true },
    label: { reflect: true },
    subtitle: { reflect: true },
    anonymous: { type: Boolean, reflect: true },
    anonymousLabel: { attribute: 'anonymous-label', reflect: true },
    kind: { reflect: true },
    kindLabel: { attribute: 'kind-label', reflect: true },
    initialsLocale: { attribute: 'initials-locale', reflect: true },
    index: { type: Number, reflect: true },
    nameRules: { attribute: false },
    members: { attribute: false },
    sprite: { attribute: false },
    size: { reflect: true },
    shape: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
  };

  declare src: string | undefined;

  declare alt: string | undefined;

  declare name: string | undefined;

  declare perf: boolean;

  declare renderBudget: number;

  declare testId: string | undefined;

  declare testClock: (() => number) | undefined;

  declare locale: string | undefined;

  declare calendar: string | undefined;

  declare timeZone: string | undefined;

  declare numberingSystem: string | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare messages: Readonly<Record<string, unknown>> | undefined;

  declare pseudoLocale: boolean;

  declare writingMode: string | undefined;

  declare lastSeen: string | undefined;

  declare copyValue: string | undefined;

  declare value: string | undefined;

  declare initials: string | undefined;

  declare fallbackIcon: string | undefined;

  declare placeholder: string;

  declare placeholderDelay: number;

  declare srcset: string | undefined;

  declare sizes: string | undefined;

  declare lazy: boolean;

  declare colorFromName: boolean;

  declare palette: readonly string[] | undefined;

  declare theme: WarAvatarTheme;

  declare density: WarAvatarDensity | undefined;

  declare colorScale: WarAvatarColorScale;

  declare fontScale: WarAvatarFontScale;

  declare resolver: WarAvatarResolver | undefined;

  declare identity: string | undefined;

  declare focalPoint: string | undefined;

  declare crossOrigin: string | undefined;

  declare referrerPolicy: string | undefined;

  declare label: string | undefined;

  declare subtitle: string | undefined;

  declare anonymous: boolean;

  declare anonymousLabel: string | undefined;

  declare kind: string | undefined;

  declare kindLabel: string | undefined;

  declare initialsLocale: string | undefined;

  declare index: number | undefined;

  declare nameRules: WarAvatarNameRules | undefined;

  declare members: readonly WarAvatarMember[] | undefined;

  declare sprite: WarAvatarSprite | undefined;

  declare size: string | number;

  declare shape: WarAvatarShape;

  declare href: string | undefined;

  declare target: string | undefined;

  constructor() {
    super();
    this.perf = false;
    this.renderBudget = 16.7;
    this.placeholder = 'skeleton';
    this.placeholderDelay = 100;
    this.lazy = false;
    this.colorFromName = false;
    this.theme = 'auto';
    this.colorScale = 'accessible';
    this.fontScale = 'md';
    this.anonymous = false;
    this.size = 'md';
    this.shape = 'circle';
  }
}
