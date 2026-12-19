import type { WarElement } from '../../base/war-element.js';
import type { WarAlert } from './war-alert.js';
import { nothing } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarAlertAction } from './actions.js';
import type { PlacementController } from './placement.js';
import type { RulesController } from './rules.js';
import { SeverityContext } from './severity-context.js';
import type { WarAlertSeverity } from './severity.js';

/** Protected and private members of WarAlert used by the split modules. */
export interface AlertHostExtras {
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
  confirming: WarAlertAction | undefined;
  overflowOpen: boolean;
  failed: boolean;
  firstMessage: number;
  composing: boolean;
  validationText: string;
  rateLimited: boolean;
  expiredActions: string[];
  waiting: boolean;
  paused: boolean;
  lifecycle: "closed" | "entering" | "open" | "exiting";
  localize: LocalizeController;
  severityContext: SeverityContext;
  iconImages: Set<HTMLImageElement>;
  failedImages: WeakSet<HTMLImageElement>;
  externalIndicator: HTMLElement | undefined;
  readonly getRules: RulesController | undefined;
  readonly getPlacer: PlacementController | undefined;
  appliedTokens: string[];
  returnFocus: HTMLElement | null;
  sizeObserver: ResizeObserver | undefined;
  sizeFrame: number;
  validated: Element | undefined;
  pendingClose: boolean;
  wasVisible: boolean;
  realized: boolean;
  announceCount: number;
  getFocusables(): HTMLElement[];
  readonly getLocale: string;
  syncTokens(): void;
  getPartTestId(suffix: string): string | undefined;
  handleKeyDown: (event: KeyboardEvent) => void;
  handleCompositionStart: () => void;
  handleCompositionEnd: () => void;
  focusOnOpen(): void;
  focusOnClose(): void;
  handleValidity: (event: Event) => void;
  syncValidation(): void;
  syncSizeObserver(): void;
  applyReleaseResources(): void;
  applyReport(name: string, since: number): void;
  renderBody(): import("lit").TemplateResult<1> | typeof nothing;
  getEffectiveDuration(): number;
  applyArmTimer(): void;
  handleTimer(): void;
  syncPause(): void;
  handleEnter: () => void;
  handleLeave: () => void;
  handleFocusIn: () => void;
  handleFocusOut: () => void;
  setLifecycle(next: 'closed' | 'entering' | 'open' | 'exiting'): void;
  syncQueue(): void;
  readonly getRequestedSeverity: string | undefined;
  handleSlottedError: (event: Event) => void;
  renderStarted: number;
  handleDismiss: () => void;
  handleSeverityRegistered: (event: Event) => void;
  handleIconError: (event: Event) => void;
  handleIconLoad: (event: Event) => void;
  applyIconListeners(): void;
  syncIconListeners(): void;
  handleIconSlot: () => void;
  readonly getTarget: Element | null;
  syncIndicator(): void;
  renderIcon(defaultIcon: string): import("lit").TemplateResult<1>;
  getSeverityLabel(name: string, definition: Readonly<WarAlertSeverity>): string;
  getMoreLabel(): string;
  getLessLabel(): string;
  isClamped(): boolean;
  renderMessages(): import("lit").TemplateResult<1> | typeof nothing;
  renderSecondary(): import("lit").TemplateResult<1>;
}

/** WarAlert as the split modules see it. */
export type AlertHost = Pick<WarAlert, keyof WarAlert> & AlertHostExtras;

/** Gives the split modules typed access to the element. */
export function getAlertHost(element: WarElement): AlertHost {
  return element as unknown as AlertHost;
}
