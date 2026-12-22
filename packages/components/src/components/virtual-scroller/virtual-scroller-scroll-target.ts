import { VirtualScrollerDevSnapshot } from './virtual-scroller-dev-snapshot.js';

/** Resolves and reads the scroll target. */
export abstract class VirtualScrollerScrollTargetView extends VirtualScrollerDevSnapshot {
  /** The space at the start that a sticky header or overlay covers. */
  get scrollInsetStart(): number {
    return this.scrollPaddingStart;
  }

  set scrollInsetStart(value: number) {
    this.scrollPaddingStart = this.clampInset(value);
  }

  /** The space at the end that a fixed overlay covers. */
  get scrollInsetEnd(): number {
    return this.scrollPaddingEnd;
  }

  set scrollInsetEnd(value: number) {
    this.scrollPaddingEnd = this.clampInset(value);
  }

  protected clampInset(value: number): number {
    if (value >= 0) return value;
    this.send('warning', { code: 'negative-inset', value });
    return 0;
  }

  /** The element that scrolls: the viewport, the window or the parent. */
  getScrollElement(): Element | Window | null {
    if (this.targetKind === 'window') return this.view;
    return this.targetEl ?? this.viewportEl;
  }

  /** The window that owns this element; a popout or iframe has its own. */
  protected get view(): Window & typeof globalThis {
    return (this.environment?.window ??
      this.ownerDocument?.defaultView ??
      (typeof window === 'undefined' ? ({} as Window) : window)) as Window &
      typeof globalThis;
  }

  protected isElement(value: unknown): value is HTMLElement {
    return (
      typeof value === 'object' &&
      value !== null &&
      (value as Node).nodeType === 1
    );
  }

  /** Walks up through shadow roots to the nearest ancestor that scrolls. */
  protected nearestScroller(): HTMLElement | null {
    let node: Node | null =
      this.parentNode ?? (this.getRootNode() as ShadowRoot).host;
    while (node) {
      if (this.isElement(node)) {
        const overflow = this.view.getComputedStyle(node).overflowY;
        if (
          overflow === 'auto' ||
          overflow === 'scroll' ||
          overflow === 'overlay'
        )
          return node;
      }
      node = node.parentNode ?? (node as ShadowRoot).host ?? null;
    }
    return null;
  }

  protected resolveTarget(): {
    kind: 'element' | 'window' | 'parent';
    el: HTMLElement | null;
  } {
    if (this.renderMode === 'static') return { kind: 'element', el: null };
    const raw =
      this.scrollTarget ??
      (this.scrollParent === 'window' ? 'window' : 'element');
    if (raw === 'element') return { kind: 'element', el: null };
    if (raw === 'window') return { kind: 'window', el: null };
    let found: HTMLElement | null = null;
    if (raw === 'auto') {
      const near = this.nearestScroller();
      return near ? { kind: 'parent', el: near } : { kind: 'window', el: null };
    }
    if (typeof raw === 'string') {
      const root = this.getRootNode() as ParentNode;
      found =
        root.querySelector?.<HTMLElement>(raw) ??
        this.ownerDocument.querySelector<HTMLElement>(raw);
    } else if (typeof raw === 'function') found = raw();
    else if (this.isElement(raw)) found = raw;
    else found = raw.current;
    if (found && found.isConnected) return { kind: 'parent', el: found };
    if (!this.targetWarned) {
      this.targetWarned = true;
      this.send('warning', { code: 'scroll-parent-unresolved' });
    }
    return { kind: 'element', el: null };
  }

  /** Binds the scroll listener to the target and reports the switch. */
  protected syncTarget(): void {
    const next = this.resolveTarget();
    if (next.kind === this.targetKind && next.el === this.targetEl) return;
    const from = this.targetKind;
    const anchor = this.getAnchor();
    this.targetCleanup?.();
    this.targetCleanup = null;
    this.envListeners = [];
    this.targetKind = next.kind;
    this.targetEl = next.el;
    this.toggleAttribute('data-target', next.kind !== 'element');
    const win = this.view;
    if (next.kind !== 'element') {
      const source: EventTarget = next.el ?? win;
      const handler = (): void => this.readTarget();
      source.addEventListener('scroll', handler, { passive: true });
      this.envListeners.push({
        target: next.kind === 'window' ? 'window' : 'parent',
        type: 'scroll',
        passive: true,
      });
      this.targetCleanup = () => source.removeEventListener('scroll', handler);
    }
    if (next.el) this.send('scrollparentresolved', { element: next.el });
    this.readTarget();
    this.syncOverscrollTarget();
    if (anchor.index >= 0 && this.totalItems)
      this.setScroll(this.offsetOf(anchor.index) - anchor.offset);
    this.send('scrolltargetchange', {
      from,
      to: next.kind,
      anchorIndex: anchor.index,
    });
    this.requestUpdate();
  }

  protected readTarget(): void {
    if (this.targetKind === 'element') return;
    const host = this.getBoundingClientRect();
    const win = this.view;
    const size = this.sizeOfTarget(win);
    this.targetSize = size;
    let offset: number;
    if (this.targetEl) {
      const box = this.targetEl.getBoundingClientRect();
      offset = this.vertical ? box.top - host.top : box.left - host.left;
    } else offset = this.vertical ? -host.top : -host.left;
    this.track(offset);
  }

  protected sizeOfTarget(win: Window & typeof globalThis): number {
    if (this.targetEl)
      return this.vertical
        ? this.targetEl.clientHeight
        : this.targetEl.clientWidth;
    const inner = this.vertical ? win.innerHeight : win.innerWidth;
    const visual = win.visualViewport;
    if (this.useVisualViewport && visual && visual.height < win.innerHeight)
      return this.vertical ? visual.height : visual.width;
    return inner || 0;
  }

  protected readonly onViewResize = (): void => {
    const win = this.view;
    if (this.targetKind === 'window') this.targetSize = this.sizeOfTarget(win);
    const orientation =
      (win.innerWidth || 0) >= (win.innerHeight || 0)
        ? 'landscape'
        : 'portrait';
    if (orientation !== this.orientationNow) {
      const first = this.orientationNow === '';
      this.orientationNow = orientation;
      if (!first) {
        this.keepAnchor(() => undefined);
        this.send('orientationchange', { orientation });
      }
    }
    this.requestUpdate();
  };

  protected abstract syncOverscrollTarget(): void;
}
