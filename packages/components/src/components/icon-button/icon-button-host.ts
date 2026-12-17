import type { WarElement } from '../../base/war-element.js';
import type { WarIconButton } from './war-icon-button.js';
import type * as Shortcut from './features/shortcut.js';
import { css, type PropertyValues, type TemplateResult } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarIconLookup } from './icon-registry.js';
import type { WarIconErrorReason, WarIconButtonErrorDetail, IconView } from './icon-button-types.js';

/** Private and protected members of WarIconButton used by the split modules. */
export interface IconButtonInternals {
  pending: boolean;
  confirming: boolean;
  feedback: "success" | "error" | undefined;
  menuOpen: boolean;
  liveText: string;
  tipOpen: boolean;
  tipDismissed: boolean;
  burst: string[];
  changeLog: string[];
  hadFocus: boolean;
  pendingFocus: FocusOptions | undefined;
  pendingClick: boolean;
  lastClick: number;
  suppressClick: boolean;
  timers: Record<string, number | undefined>;
  repeatCount: number;
  view: IconView;
  hasSlotted: boolean;
  labelNarrow: boolean;
  imageFailed: boolean;
  visible: boolean;
  disabledByForm: boolean;
  localize: LocalizeController;
  internals: ElementInternals | undefined;
  requestKey: string;
  token: number;
  animationRun: number;
  pendingError: WarIconButtonErrorDetail | undefined;
  stopWidth: (() => void) | undefined;
  stopVisible: (() => void) | undefined;
  fontSheet: CSSStyleSheet | undefined;
  missingNode: Element | null | undefined;
  stopMessages: (() => void) | undefined;
  readonly effectiveLocale: string;
  t(key: string, values?: Record<string, string | number>): string;
  readonly badgeText: string;
  facts: { hovered: boolean; focused: boolean; };
  shownStates: string;
  slotWatch: MutationObserver | undefined;
  setFact(name: 'hovered' | 'focused', on: boolean): void;
  syncStates(): void;
  prefersReducedMotion(): boolean;
  watchWidth(): void;
  watchVisibility(): void;
  willUpdate(changed: PropertyValues<WarIconButton>): void;
  firstUpdated(): void;
  updated(changed: PropertyValues<WarIconButton>): void;
  trackChanges(changed: PropertyValues<WarIconButton>): void;
  say(text: string): void;
  warnWithoutLabel(): void;
  readonly effectiveSpec: string;
  readonly effectiveFilled: boolean;
  refreshIcon(): void;
  viewOf(lookup: WarIconLookup, spec: string): IconView;
  spriteHref(href: string, id: string): string | undefined;
  fail(reason: WarIconErrorReason, icon: string): IconView;
  syncSlotted(): void;
  readonly rtl: boolean;
  readonly mirrored: boolean;
  readonly hardDisabled: boolean;
  readonly nativeBase: HTMLElement | null;
  storage(): Storage | undefined;
  saveToggle(active: boolean): void;
  restoreToggle(): void;
  stopResponsive: (() => void) | undefined;
  watchResponsive(): void;
  readonly busy: boolean;
  handleClick: (event: MouseEvent) => void;
  cancelConfirm(): void;
  timer(name: string, run?: () => void, ms?: number): void;
  perform(event?: MouseEvent): void;
  runAction(): void;
  failAction(error: unknown): void;
  wireBehaviour(): void;
  readonly shortcutHost: Shortcut.ShortcutHost;
  syncShortcut(force?: boolean): void;
  renderGlyph(): unknown;
  adoptCss(owner: object, css: string | undefined): void;
  handleIconError: () => void;
  handleImageError: () => void;
  renderIcon(): TemplateResult;
  renderOverlays(badge: string, progress: number | undefined): TemplateResult;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarIconButton as the split modules see it: public members plus IconButtonInternals. */
export type IconButtonHost = Pick<WarIconButton, keyof WarIconButton> & IconButtonInternals;

/** Gives the split modules typed access to the element's private members. */
export function getIconButtonHost(element: WarElement): IconButtonHost {
  return element as unknown as IconButtonHost;
}
