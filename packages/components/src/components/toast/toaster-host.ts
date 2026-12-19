import type { WarToasterStore } from './toast-store.js';
import type { WarToaster } from './war-toaster.js';
import { nothing, type PropertyValues } from 'lit';
import type { WarToastDirection } from './toast-transitions.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarToastAnnouncement } from './toast-announce.js';
import type { WarToastAction, WarToastRenderContext, WarToastSnapshot } from './toast-store.js';
import type { WarToasterPosition, WarToasterSwipeDirection, Swipe, ActionState } from './toaster-types.js';

/** Private and protected members of WarToaster used by the split modules. */
export interface ToasterInternals {
  expandedGroups: Set<string>;
  renderGroupSummary(groupId: string, members: readonly WarToastSnapshot[]): import("lit").TemplateResult<1>;
  portalling: boolean;
  viewportWidth: number;
  baseRule: { position: WarToasterPosition; applied?: WarToasterPosition; } | undefined;
  effectiveMax: number | undefined;
  obscureFrame: number | undefined;
  obscureActive: boolean;
  toastPositions: Map<string, { x: number; y: number; }>;
  toastStates: Map<string, string>;
  resolved: string;
  swiping: Swipe | undefined;
  focusedAlerts: Set<string>;
  expanded: Set<string>;
  actionState: Map<string, ActionState>;
  ticker: number | undefined;
  stampTicker: number | undefined;
  localize: LocalizeController;
  bound: WarToasterStore | undefined;
  release: (() => void)[];
  origin: HTMLElement | undefined;
  resolvePortal(): Element | undefined;
  applyResponsive(): void;
  willUpdate(): void;
  writeLive(announcement: WarToastAnnouncement): void;
  text(key: string, values?: Record<string, string | number>): string;
  bind(): void;
  unbind(): void;
  applyTheme(): void;
  update(changed: PropertyValues): void;
  scheduleObscureCheck(): void;
  checkObscured(): void;
  clearObscure(): void;
  travelDirection(): WarToastDirection;
  runMotion(): void;
  updated(): void;
  onHotkey(event: KeyboardEvent): void;
  hasFocusWithin(): boolean;
  hasFocusable(): boolean;
  newestOnTop(): boolean;
  pause(id: string, source: 'hover' | 'focus'): void;
  resume(id: string, source: 'hover' | 'focus'): void;
  onFocusIn(event: FocusEvent, id: string): void;
  onFocusOut(event: FocusEvent, id: string): void;
  close(id: string, reason: string, data?: unknown): void;
  setActionState(id: string, state?: ActionState): void;
  act(toast: WarToastSnapshot, action: WarToastAction): void;
  submit(toast: WarToastSnapshot, value: string): void;
  renderActions(toast: WarToastSnapshot): import("lit").TemplateResult<1> | typeof nothing;
  renderInput(toast: WarToastSnapshot): import("lit").TemplateResult<1> | typeof nothing;
  renderProgress(toast: WarToastSnapshot): import("lit").TemplateResult<1> | typeof nothing;
  onToastKey(event: KeyboardEvent, toast: WarToastSnapshot): void;
  onBodyClick(event: MouseEvent, toast: WarToastSnapshot): void;
  directions(): string[];
  emitSwipe(id: string, phase: string, direction: string, distance: number): boolean;
  travel(event: PointerEvent): { dx: number; dy: number; direction: WarToasterSwipeDirection; distance: number; };
  onPointerDown(event: PointerEvent, toast: WarToastSnapshot): void;
  onPointerMove(event: PointerEvent): void;
  onPointerUp(event: PointerEvent): void;
  onArrow(event: KeyboardEvent): boolean;
  focusAlerts(): void;
  renderText(toast: WarToastSnapshot): import("lit").TemplateResult<1>;
  renderExtras(toast: WarToastSnapshot): import("lit").TemplateResult<1>;
  renderAvatar(toast: WarToastSnapshot): import("lit").TemplateResult<1> | typeof nothing;
  renderTimestamp(toast: WarToastSnapshot): import("lit").TemplateResult<1> | typeof nothing;
  roleFor(toast: WarToastSnapshot): string;
  rendered: Map<string, { snapshot: WarToastSnapshot; node: Node | null; }>;
  context(toast: WarToastSnapshot): WarToastRenderContext;
  renderedContent(toast: WarToastSnapshot): Node | null;
  customActions(toast: WarToastSnapshot): Node | null;
  renderToast(toast: WarToastSnapshot, depth: number, index: number): import("lit").TemplateResult<1>;
  renderFrame(toast: WarToastSnapshot, content: Node | null | undefined, icon: unknown, hasClose: boolean, failed: string | undefined): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarToaster as the split modules see it: public members plus ToasterInternals. */
export type ToasterHost = Pick<WarToaster, keyof WarToaster> & ToasterInternals;

/** Gives the split modules typed access to the element's private members. */
export function getToasterHost(element: object): ToasterHost {
  return element as unknown as ToasterHost;
}
