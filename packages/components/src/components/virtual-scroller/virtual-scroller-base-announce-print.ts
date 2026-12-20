import { getIndexForKey } from './virtual-scroller-scroll-commands.js';
import { handleFinishReorder } from './virtual-scroller-drag-reorder.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { getInteractionState, setInteractionState } from './virtual-scroller-interaction-state.js';
import { handleT } from './virtual-scroller-search.js';
import { handleSpeak, handleAnnounceMessage } from './virtual-scroller-announcements.js';
import { handleDirMutation, handleMotion } from './virtual-scroller-listeners.js';
import { handleBeforePrint, handleAfterPrint, renderForPrint, handleEndPrint } from './virtual-scroller-printing.js';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import { VirtualScrollerDragReorderBase } from './virtual-scroller-base-drag-reorder.js';

/** Holds the announce print behavior of the virtual scroller. */
export abstract class VirtualScrollerAnnouncePrintBase extends VirtualScrollerDragReorderBase {


  private endDrag(cancel: boolean, event?: PointerEvent): void {
    const d = getVirtualScrollerHost(this).drag!;
    getVirtualScrollerHost(this).drag = null;
    getVirtualScrollerHost(this).autoSpeed = 0;
    window.removeEventListener('pointermove', getVirtualScrollerHost(this).onPointerMove);
    window.removeEventListener('pointerup', getVirtualScrollerHost(this).onPointerUp);
    window.removeEventListener('keydown', getVirtualScrollerHost(this).onDragKey);
    this.removeAttribute('data-dragging');
    WarVirtualScroller.dragging = null;
    this.requestUpdate();
    if (!d.started) return;
    getVirtualScrollerHost(this).suppressClick = true;
    setTimeout(() => (getVirtualScrollerHost(this).suppressClick = false), 0);
    if (cancel)
      return void this.send('reordercancel', { keys: d.keys, from: d.from });
    if (d.to < 0 || !d.target) return;
    if (d.target !== (this as unknown as WarVirtualScroller)) {
      const items = d.keys.map((k) => this.itemAt(this.getIndexForKey(k)));
      if (
        d.target.send(
          'transfer',
          { keys: d.keys, items, index: d.to, source: this },
          true,
        )
      ) {
        this.send('transferred', { keys: d.keys, target: d.target });
        getVirtualScrollerHost(this).picked = new Set(
          [...getVirtualScrollerHost(this).picked].filter((k) => !d.keys.includes(k)),
        );
        if (d.keys.includes(getVirtualScrollerHost(this).focusKey)) getVirtualScrollerHost(this).focusKey = undefined;
      }
      return;
    }
    handleFinishReorder(getVirtualScrollerHost(this), d.keys, d.from, d.to, 'pointer');
    void event;
  }

  private grabbed: { key: unknown; from: number; to: number } | null = null;

  /** The state of selection, focus and anchor as plain, versioned data. */
  getInteractionState(): { version: 1; selection: { mode: 'keys' | 'all'; keys: unknown[]; exclusions: unknown[] }; focusedKey: unknown; anchorKey: unknown; } { return getInteractionState(getVirtualScrollerHost(this)); }

  /** Restores a saved state; keys that are not loaded yet are waited for. */
  async setInteractionState(state: unknown, options: { restoreFocus?: boolean; timeout?: number } = {},): Promise<{ status: 'complete' | 'partial' | 'failed'; missing: unknown[]; }> { return setInteractionState(getVirtualScrollerHost(this), state, options); }

  private liveTimer: ReturnType<typeof setTimeout> | undefined;

  private positionTimer: ReturnType<typeof setTimeout> | undefined;

  private loadActive = 0;

  private loadedSince = 0;

  private loadStartLength = 0;

  private lastAriaTotal: number | undefined;

  private didDefault = false;

  private quiet = false;

  private refocus = -1;

  private mql: MediaQueryList | null = null;

  private printing = false;

  private printScroll = 0;

  private found = 0;

  private interactive = false;

  private t(key: string, values: Record<string, string | number> = {}): string { return handleT(getVirtualScrollerHost(this), key, values); }

  private autoIndex = false;

  private indexOrder = new Map<string, number>();

  private readonly i18nSeen = new Set<string>();

  protected override speak(message: string, level: 'minimal' | 'normal' | 'verbose' = 'normal',): void { handleSpeak(getVirtualScrollerHost(this), message, level); }

  /** Sends your own message to the live region; errors can be assertive. */
  announceMessage(message: string, assertive = false): void { handleAnnounceMessage(getVirtualScrollerHost(this), message, assertive); }

  private lastDir: 'ltr' | 'rtl' = 'ltr';

  private dirWatch: MutationObserver | null = null;

  private readonly onDirMutation = (): void => handleDirMutation(getVirtualScrollerHost(this));

  private readonly onMotion = (): void => handleMotion(getVirtualScrollerHost(this));

  private readonly onBeforePrint = (): void => handleBeforePrint(getVirtualScrollerHost(this));

  private readonly onAfterPrint = (): void => handleAfterPrint(getVirtualScrollerHost(this));

  /** Draws the printable markup at once, as `beforeprint` does. */
  async renderForPrint(): Promise<boolean> { return renderForPrint(getVirtualScrollerHost(this)); }

  /** Ends the printable view and brings the scroll position back. */
  endPrint(): void { handleEndPrint(getVirtualScrollerHost(this)); }
}
