import { render } from './toaster-render-region.js';
import { prepareToasterPortal, setupToasterListeners } from './toaster-lifecycle.js';
import type { PropertyValues } from 'lit';
import type { WarToastDirection } from './toast-transitions.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarToastAnnouncement } from './toast-announce.js';
import type { WarToastRenderContext, WarToasterStore, WarToastSnapshot } from './toast-store.js';
import type { WarToasterPosition, Swipe, ActionState } from './toaster-types.js';
import { getToasterHost } from './toaster-host.js';
import { resolvePortal, applyResponsive, willUpdate, writeLive, text, bind, unbind, setTheme, applyTheme } from './toaster-lifecycle.js';
import { scheduleObscureCheck, checkObscured, clearObscure, travelDirection, runMotion, updated } from './toaster-motion.js';
import { focus, pause, resume } from './toaster-focus.js';
import { expandGroup, renderGroupSummary, renderText, renderExtras, renderAvatar, renderTimestamp, roleFor, context, renderedContent, customActions } from './toaster-render-parts.js';
import { renderToast, renderFrame } from './toaster-render-card.js';
import type { WarToaster } from './war-toaster.js';

/** Campos privados, ciclo de vida de Lit, portal, movimiento y renderizado de `WarToaster`. */
export class ToasterBaseLifecycle extends WarElement {
  private readonly expandedGroups = new Set<string>();

  private portalling = false;

  private viewportWidth = 0;

  private baseRule:
    { position: WarToasterPosition; applied?: WarToasterPosition } | undefined;

  private effectiveMax: number | undefined;

  private obscureFrame: number | undefined;

  private obscureActive = false;

  private readonly toastPositions = new Map<string, { x: number; y: number }>();

  private readonly toastStates = new Map<string, string>();

  /** Reads are batched per update; `forcedLayouts` stays at most one per batch. */
  readonly layoutStats = { batches: 0, reads: 0, writes: 0 };

  private resolved = '';

  private swiping?: Swipe;

  private readonly focusedAlerts = new Set<string>();

  private readonly expanded = new Set<string>();

  private readonly actionState = new Map<string, ActionState>();

  private ticker?: ReturnType<typeof setInterval>;

  private stampTicker?: ReturnType<typeof setInterval>;

  private readonly localize = new LocalizeController(this);

  private bound?: WarToasterStore;

  private release: (() => void)[] = [];

  /** Last focused element outside the region, to restore focus on dismissal. */
  private origin?: HTMLElement;

  private rendered = new Map<
    string,
    { snapshot: WarToastSnapshot; node: Node | null }
  >();

  override connectedCallback(): void {
    if (prepareToasterPortal(getToasterHost(this))) return;
    super.connectedCallback();
    setupToasterListeners(getToasterHost(this));
  }

  private resolvePortal(): Element | undefined { return resolvePortal(getToasterHost(this)); }

  private applyResponsive(): void { applyResponsive(getToasterHost(this)); }

  protected override willUpdate(): void { willUpdate(getToasterHost(this)); }

  private writeLive(announcement: WarToastAnnouncement): void { writeLive(getToasterHost(this), announcement); }

  /** A built-in string: the `messages` override first, then the catalog. */
  private text(key: string, values: Record<string, string | number> = {}) { return text(getToasterHost(this), key, values); }

  private bind(): void { bind(getToasterHost(this)); }

  private unbind(): void { unbind(getToasterHost(this)); }

  /** Changes the theme at runtime; toasts and timers are not touched. */
  setTheme(theme: string): void { setTheme(getToasterHost(this), theme); }

  private applyTheme(): void { applyTheme(getToasterHost(this)); }

  protected override update(changed: PropertyValues): void {
    this.toastPositions.clear();
    if (getToasterHost(this).reorderTransition)
      for (const element of this.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part~="toast"][data-toast-id]',
      ) ?? []) {
        const box = element.getBoundingClientRect();
        this.toastPositions.set(element.dataset['toastId']!, {
          x: box.left,
          y: box.top,
        });
      }
    super.update(changed);
  }

  private scheduleObscureCheck(): void { scheduleObscureCheck(getToasterHost(this)); }

  private checkObscured(): void { checkObscured(getToasterHost(this)); }

  private clearObscure(): void { clearObscure(getToasterHost(this)); }

  private travelDirection(): WarToastDirection { return travelDirection(getToasterHost(this)); }

  private runMotion(): void { runMotion(getToasterHost(this)); }

  protected override updated(): void { updated(getToasterHost(this)); }

  override render() { return render(getToasterHost(this)); }

  private renderToast(toast: WarToastSnapshot, depth: number, index: number) { return renderToast(getToasterHost(this), toast, depth, index); }

  private renderFrame(toast: WarToastSnapshot, content: Node | null | undefined, icon: unknown, hasClose: boolean, failed: string | undefined,) { return renderFrame(getToasterHost(this), toast, content, icon, hasClose, failed); }

  private renderText(toast: WarToastSnapshot) { return renderText(getToasterHost(this), toast); }

  private renderExtras(toast: WarToastSnapshot) { return renderExtras(getToasterHost(this), toast); }

  private renderAvatar(toast: WarToastSnapshot) { return renderAvatar(getToasterHost(this), toast); }

  private renderTimestamp(toast: WarToastSnapshot) { return renderTimestamp(getToasterHost(this), toast); }

  private roleFor(toast: WarToastSnapshot): string { return roleFor(getToasterHost(this), toast); }

  private context(toast: WarToastSnapshot): WarToastRenderContext { return context(getToasterHost(this), toast); }

  /** Output of `render`, kept until the toast changes. */
  private renderedContent(toast: WarToastSnapshot): Node | null { return renderedContent(getToasterHost(this), toast); }

  private customActions(toast: WarToastSnapshot): Node | null { return customActions(getToasterHost(this), toast); }

  expandGroup(groupId: string, expanded = true): void { expandGroup(getToasterHost(this), groupId, expanded); }

  private renderGroupSummary(groupId: string, members: readonly WarToastSnapshot[],) { return renderGroupSummary(getToasterHost(this), groupId, members); }
}
