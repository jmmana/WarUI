import type { PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarDrawerState, WarDrawerReason, WarDrawerOutcome, WarDrawerResult, Source } from './drawer-types.js';
import { getDrawerHost } from './drawer-host.js';
import { pixels, state } from './drawer-layout.js';
import { show, hide, toggle, closed, syncDialog, setPhase, request, commit, transition } from './drawer-transitions.js';
import { willUpdate, firstUpdated, updated } from './drawer-lifecycle.js';
import { panelStyle, render } from './drawer-render.js';

/** Campos privados, ciclo de vida de Lit, transiciones y renderizado de `WarDrawer`. */
export class DrawerBaseLifecycle extends WarElement {
  private contentLoad: Promise<void> | undefined;

  private published = '';

  private settleTimer = 0;

  private announcement = '';

  private edgeStart: { x: number; y: number } | null = null;

  private peeking = false;

  private savedScroll = 0;

  private moved: { element: HTMLElement; style: string } | null = null;

  /** Size chosen with the handle; replaces `size` until it is reset. */
  private resized = '';

  private drag: { pointer: number; start: number; size: number } | null = null;

  private readonly i18n = new LocalizeController(this);

  /** Committed open state; `open` is the requested one. */
  private target = false;

  private phase: WarDrawerState = 'closed';

  private mounted = false;

  private token = 0;

  private settleCurrent: ((part: Partial<WarDrawerOutcome>) => void) | null =
    null;

  private current: Promise<WarDrawerOutcome> | null = null;

  private pending: {
    next: boolean;
    promise: Promise<WarDrawerOutcome>;
    abort: () => void;
  } | null = null;

  private last: WarDrawerResult = { reason: 'programmatic', result: undefined };

  private waiters: ((value: WarDrawerResult) => void)[] = [];

  private returnFocus: HTMLElement | null = null;

  private pressedScrim = false;

  /** Controlled mode: the change the owner was asked to make. */
  private asked: {
    next: boolean;
    reason: WarDrawerReason;
    result: unknown;
  } | null = null;

  private lastSize = -1;

  private footerFilled = false;

  private keyLoaded = '';

  private backEntry = false;

  private skipBack = false;

  private detected: 'ltr' | 'rtl' | null = null;

  private detectedText = '';

  private readonly diagnosed = new Set<string>();

  private content: Node[] = [];

  private sizeObserver: ResizeObserver | null = null;

  /** Scroll offset of the body, in pixels. */
  get bodyScroll(): number {
    return this.renderRoot.querySelector('.body')?.scrollTop ?? 0;
  }

  set bodyScroll(top: number) {
    const body = this.renderRoot.querySelector('.body');
    if (body) body.scrollTop = top;
    this.savedScroll = top;
  }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getDrawerHost(this), changed); }

  protected override firstUpdated(): void { firstUpdated(getDrawerHost(this)); }

  protected override updated(changed: PropertyValues): void { updated(getDrawerHost(this), changed); }

  override render() { return render(getDrawerHost(this)); }

  private panelStyle(): string { return panelStyle(getDrawerHost(this)); }

  show(reason: WarDrawerReason = 'programmatic'): Promise<WarDrawerOutcome> { return show(getDrawerHost(this), reason); }

  hide(reason: WarDrawerReason = 'programmatic', result?: unknown,): Promise<WarDrawerOutcome> { return hide(getDrawerHost(this), reason, result); }

  toggle(reason: WarDrawerReason = 'programmatic'): Promise<WarDrawerOutcome> { return toggle(getDrawerHost(this), reason); }

  /** Resolves with the reason and result of the next (or last) completed close. */
  closed(): Promise<WarDrawerResult> { return closed(getDrawerHost(this)); }

  /** Puts a modal root in the top layer, which traps focus and makes the page inert. */
  private syncDialog(): void { syncDialog(getDrawerHost(this)); }

  private setPhase(current: WarDrawerState): void { setPhase(getDrawerHost(this), current); }

  private request(next: boolean, reason: WarDrawerReason, source: Source, result?: unknown,): Promise<WarDrawerOutcome> { return request(getDrawerHost(this), next, reason, source, result); }

  private commit(next: boolean, reason: WarDrawerReason, source: Source, result: unknown,): Promise<WarDrawerOutcome> { return commit(getDrawerHost(this), next, reason, source, result); }

  private async transition(next: boolean, reason: WarDrawerReason, result: unknown, token: number,): Promise<void> { return transition(getDrawerHost(this), next, reason, result, token); }
}
