import type { PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarBottomSheetDetent } from './sheet-geometry.js';
import type { WarBottomSheetState, WarBottomSheetReason, WarBottomSheetOutcome, WarBottomSheetResult, WarBottomSheetProfile, Gesture } from './sheet-types.js';
import { getBottomSheetHost } from './sheet-host.js';
import { next } from './sheet-api.js';
import { listen, willUpdate, firstUpdated, updated, syncStyles, setPhase, syncHooks, engage, disengage, pushEntry, onPopState, arm, mountContent, destroyContent } from './sheet-lifecycle.js';
import { request, commit, transition } from './sheet-transitions.js';
import { layout } from './sheet-layout.js';
import { onTriggerClick, onSubmit, onFocusIn, onBodyScroll, restoreAnchor } from './sheet-focus.js';
import { syncTheme } from './sheet-accessibility.js';

/** Campos privados, ciclo de vida de Lit, transiciones y sincronización de `WarBottomSheet`. */
export class SheetBaseLifecycle extends WarElement {
  private readonly i18n = new LocalizeController(this);

  private target = false;

  private phase: WarBottomSheetState = 'closed';

  private mounted = false;

  private token = 0;

  private settleCurrent:
    ((part: Partial<WarBottomSheetOutcome>) => void) | null = null;

  private current: Promise<WarBottomSheetOutcome> | null = null;

  private pendingRequest: {
    next: boolean;
    promise: Promise<WarBottomSheetOutcome>;
    abort: () => void;
  } | null = null;

  private asked: { next: boolean; reason: WarBottomSheetReason } | null = null;

  private resolved: WarBottomSheetDetent[] = [];

  private signature = '';

  private lastHeight = 0;

  private profile: WarBottomSheetProfile | null = null;

  private gesture: Gesture | null = null;

  private returnFocus: HTMLElement | null = null;

  private releaseLock: (() => void) | null = null;

  private sessionCleanups: (() => void)[] = [];

  private content: Node[] = [];

  private panelHistory: string[] = [];

  private session = 0;

  private resultWaiters: ((result: WarBottomSheetResult) => void)[] = [];

  private result: { cancelled: boolean; value: unknown } = {
    cancelled: true,
    value: undefined,
  };

  private expiry: ReturnType<typeof setTimeout> | undefined;

  private expired = false;

  private confirming: WarBottomSheetReason | null = null;

  private announcement = '';

  private boundary = '';

  private anchor: { element: Element; top: number } | null = null;

  private historyEntry = false;

  private pushed: { element: HTMLElement; padding: string } | null = null;

  private edge: { pointer: number; y: number; travel: number } | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    if (view) {
      const observer = new view.MutationObserver(() => {
        getBottomSheetHost(this).syncTheme();
        this.requestUpdate();
      });
      for (let node = this.parentElement; node; node = node.parentElement)
        observer.observe(node, {
          attributeFilter: ['dir', 'lang', 'data-theme', 'class'],
        });
      this.disposables.add(() => observer.disconnect());
      const content = new view.MutationObserver((records) => {
        if (records.every((record) => record.target === this)) {
          if (records.every((record) => record.type === 'attributes')) return;
        }
        getBottomSheetHost(this).restoreAnchor();
        if (getBottomSheetHost(this).target) getBottomSheetHost(this).layout();
        getBottomSheetHost(this).onBodyScroll();
      });
      content.observe(this, {
        childList: true,
        subtree: true,
        characterData: true,
        attributeFilter: ['open', 'hidden'],
      });
      this.disposables.add(() => content.disconnect());
    }
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    this.listen(this.ownerDocument, 'click', getBottomSheetHost(this).onTriggerClick);
    this.listen(this, 'submit', getBottomSheetHost(this).onSubmit, true);
    this.listen(this, 'focusin', getBottomSheetHost(this).onFocusIn);
    getBottomSheetHost(this).syncTheme();
    if (getBottomSheetHost(this).mounted) {
      this.requestUpdate();
      if (getBottomSheetHost(this).target) void this.updateComplete.then(() => this.engage());
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    // Settle everything quietly: no events fire after removal.
    getBottomSheetHost(this).token += 1;
    getBottomSheetHost(this).gesture = null;
    getBottomSheetHost(this).pendingRequest?.abort();
    getBottomSheetHost(this).pendingRequest = null;
    getBottomSheetHost(this).settleCurrent?.({ interrupted: true });
    this.disengage();
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>('dialog');
    if (dialog?.open) dialog.close();
    getBottomSheetHost(this).phase = getBottomSheetHost(this).target ? 'open' : 'closed';
  }

  private listen(target: EventTarget, type: string, listener: (event: never) => void, capture = false, bag: Set<() => void> | null = null,): void { listen(getBottomSheetHost(this), target, type, listener, capture, bag); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getBottomSheetHost(this), changed); }

  protected override firstUpdated(): void { firstUpdated(getBottomSheetHost(this)); }

  protected override updated(changed: PropertyValues): void { updated(getBottomSheetHost(this), changed); }

  /** Custom properties are written through CSSOM, which a strict CSP allows. */
  private syncStyles(): void { syncStyles(getBottomSheetHost(this)); }

  private request(next: boolean, reason: WarBottomSheetReason, source: 'method' | 'user' | 'prop',): Promise<WarBottomSheetOutcome> { return request(getBottomSheetHost(this), next, reason, source); }

  private commit(next: boolean, reason: WarBottomSheetReason, source: 'method' | 'user' | 'prop',): Promise<WarBottomSheetOutcome> { return commit(getBottomSheetHost(this), next, reason, source); }

  private async transition(next: boolean, reason: WarBottomSheetReason, token: number, wasClosed: boolean,): Promise<void> { return transition(getBottomSheetHost(this), next, reason, token, wasClosed); }

  private setPhase(phase: WarBottomSheetState): void { setPhase(getBottomSheetHost(this), phase); }

  private syncHooks(): void { syncHooks(getBottomSheetHost(this)); }

  /** Everything that lasts for as long as the sheet is open. */
  private engage(): void { engage(getBottomSheetHost(this)); }

  private disengage(): void { disengage(getBottomSheetHost(this)); }

  private pushEntry(): void { pushEntry(getBottomSheetHost(this)); }

  private arm(): void { arm(getBottomSheetHost(this)); }

  private mountContent(): void { mountContent(getBottomSheetHost(this)); }

  private destroyContent(): void { destroyContent(getBottomSheetHost(this)); }

  private readonly onPopState = (): void => onPopState(getBottomSheetHost(this));
}
