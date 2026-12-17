import { nextScrollAreaId } from './scroll-area-constants.js';
import type * as Gesture from './features/gesture.js';
import type { PropertyValues } from 'lit';
import { watchLocale } from '../../base/locale-watch.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { WarScrollAreaAxis, WarScrollAreaController } from './scroll-area-core.js';
import { asScrollArea, getScrollAreaHost } from './scroll-area-host.js';
import { pinned, viewport, getViewport, viewportElement, release, observe, firstUpdated, updated } from './scroll-area-lifecycle.js';
import { stopAutoScroll } from './scroll-area-navigation.js';
import { onScroll } from './scroll-area-activity.js';
import { onWheel, onKeyDown, onClick, onThumbDown, onTrackDown, onPointerDown, onPointerUp } from './scroll-area-input.js';
import { arrow, bar, render } from './scroll-area-render.js';

/** Campos privados, ciclo de vida de Lit, handlers de entrada y renderizado de `WarScrollArea`. */
export class ScrollAreaBaseLifecycle extends WarElement {
  private readonly uid = nextScrollAreaId();

  private controller: WarScrollAreaController | undefined;

  private frame = 0;

  private endTimer: ReturnType<typeof setTimeout> | undefined;

  private hideTimer: ReturnType<typeof setTimeout> | undefined;

  private repeatTimer: ReturnType<typeof setTimeout> | undefined;

  private glowTimer: ReturnType<typeof setTimeout> | undefined;

  private animation = 0;

  private auto = 0;

  private autoDelta = { x: 0, y: 0 };

  private inertia = 0;

  private emittedAt = 0;

  private lastOverflow = '';

  private lastMetrics = '';

  private lastEdges = { top: true, bottom: false, start: true, end: false };

  private loadedAt = -1;

  private snapped = -1;

  private chainSince = 0;

  private hovering = false;

  private scrolling = false;

  private dragging: WarScrollAreaAxis | null = null;

  private activity = 'idle';

  private anchorTop: number | undefined;

  private wheelPassiveBound: boolean | undefined;

  private restored = false;

  private themed: string[] = [];

  private gesture:
    | {
        id: number;
        x: number;
        y: number;
        lastX: number;
        lastY: number;
        vx: number;
        vy: number;
        moved: boolean;
        pull: boolean;
      }
    | undefined;

  private pinnedState = true;

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    this.disposables.add(() => getScrollAreaHost(this).release());
    if (this.hasUpdated) getScrollAreaHost(this).observe();
  }

  protected override firstUpdated(): void { firstUpdated(getScrollAreaHost(this)); }

  protected override updated(changed: PropertyValues): void { updated(getScrollAreaHost(this), changed); }

  /** Whether stick-to-bottom is currently following new content. */
  get pinned(): boolean { return pinned(getScrollAreaHost(this)); }

  private get viewport(): HTMLElement | null { return viewport(getScrollAreaHost(this)); }

  /** The element that actually scrolls, for virtualization libraries. */
  getViewport(): HTMLElement | null { return getViewport(getScrollAreaHost(this)); }

  get viewportElement(): HTMLElement | null { return viewportElement(getScrollAreaHost(this)); }

  private arrow(axis: WarScrollAreaAxis, direction: number, label: string) { return arrow(getScrollAreaHost(this), axis, direction, label); }

  private bar(axis: WarScrollAreaAxis) { return bar(getScrollAreaHost(this), axis); }

  protected override render() { return render(getScrollAreaHost(this)); }

  private readonly onScroll = () => onScroll(getScrollAreaHost(this));

  private readonly onWheel = (event: WheelEvent) => onWheel(getScrollAreaHost(this), event);

  private readonly onKeyDown = (event: KeyboardEvent) => onKeyDown(getScrollAreaHost(this), event);

  private readonly onClick = (event: MouseEvent) => onClick(getScrollAreaHost(this), event);

  private readonly onThumbDown = (event: PointerEvent) => onThumbDown(getScrollAreaHost(this), event);

  private readonly stopRepeat = () => clearTimeout(this.repeatTimer);

  private readonly onTrackDown = (event: PointerEvent) => onTrackDown(getScrollAreaHost(this), event);

  private readonly onPointerDown = (event: PointerEvent) => onPointerDown(getScrollAreaHost(this), event);

  private readonly onPointerMove = (event: PointerEvent) =>
    this.feature<typeof Gesture>('gesture')?.pointerMove(asScrollArea(getScrollAreaHost(this)), event);

  private readonly onPointerUp = (event: PointerEvent) => onPointerUp(getScrollAreaHost(this), event);

  private readonly onDragOver = (event: DragEvent) =>
    this.feature<typeof Gesture>('gesture')?.dragOver(asScrollArea(getScrollAreaHost(this)), event);

  private readonly onDragStop = () => getScrollAreaHost(this).stopAutoScroll();
}
