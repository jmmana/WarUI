import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { loadFeature } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import {
  ratingProviderValues,
  subscribeRatingConfig,
} from '../rating/rating-config.js';
import {
  boxConstrain,
  boxParseHandles,
  boxParseRatio,
  boxLengthToPixels,
  type WarResizableBoxContext,
  type WarResizableBoxHandle,
  type WarResizableBoxSizeOptions,
} from './resizable-box-model.js';
import type * as Storage from './features/storage.js';
import { resizableBoxStyles } from './resizable-box-styles.js';
import { en as resizableBoxMessages } from '@warlockcode/warui-core/i18n/messages/resizable-box';
import { registerMessages } from '../../base/messages.js';

registerMessages('resizable-box', 'en', resizableBoxMessages);

export interface WarResizableBoxSize {
  width: number;
  height: number;
}

export interface WarResizableBoxPreset {
  name: string;
  width: number | string;
  height: number | string;
}

type Source = 'pointer' | 'touch' | 'keyboard' | 'api' | 'reset' | 'preset';

const NAMES: Record<string, string> = {
  n: 'resiTop',
  s: 'resiBottom',
  e: 'resiRight',
  w: 'resiLeft',
  ne: 'resiTopRight',
  nw: 'resiTopLeft',
  se: 'resiBottomRight',
  sw: 'resiBottomLeft',
};

/** Properties a `<war-ui-config>` provider can default. */
export interface WarResizableBoxDiagnostic {
  code: 'no-label' | 'no-bounds' | 'no-keyboard-step';
  message: string;
}

const PROVIDED = [
  'locale',
  'theme',
  'density',
  'respectReducedMotion',
] as const;

/**
 * @tag war-resizable-box
 *
 * A box the user can resize with pointer, touch or keyboard. Its children
 * are the content.
 *
 * @fires war-resize-start - Cancelable; a resize is about to start.
 * @fires war-resize - The size is changing; detail has deltaX and deltaY.
 * @fires war-resize-end - The resize finished.
 * @fires war-resize-cancel - The resize was cancelled with Escape.
 * @csspart container
 * @csspart content
 * @csspart handle
 * @csspart badge
 * @slot - The content of the box.
 * @cssprop --war-resi-border-width - Border width.
 * @cssprop --war-resi-radius - Corner radius.
 * @cssprop --war-resi-handle-active - Handle colour while resizing.
 * @cssprop --war-resi-focus-ring - Focus ring colour.
 */
export class WarResizableBox extends WarKitElement {
  static readonly suffix = 'resizable-box';

  static override styles = [WarKitElement.styles as never, resizableBoxStyles];

  /** Loaded when one of their properties is set; `resizable-box/full` loads all. */
  static override features = {
    storage: {
      props: { storageKey: '' },
      load: () => import('./features/storage.js'),
    },
  };

  static override properties = {
    ...WarKitElement.properties,
    width: {},
    height: {},
    minWidth: { attribute: 'min-width' },
    maxWidth: { attribute: 'max-width' },
    minHeight: { attribute: 'min-height' },
    maxHeight: { attribute: 'max-height' },
    handles: {},
    axis: {},
    step: { type: Number },
    largeStep: { type: Number, attribute: 'large-step' },
    snapPoints: { type: Array, attribute: 'snap-points' },
    snapThreshold: { type: Number, attribute: 'snap-threshold' },
    aspectRatio: { attribute: 'aspect-ratio' },
    constrainToParent: { type: Boolean, attribute: 'boxConstrain-to-parent' },
    disabled: { type: Boolean, reflect: true },
    storageKey: { attribute: 'storage-key' },
    presets: { type: Array },
    variant: { reflect: true },
    handleStyle: { attribute: 'handle-style' },
    showSizeBadge: { attribute: 'show-size-badge' },
    unstyled: { type: Boolean },
    animated: { type: Boolean },
    respectReducedMotion: {
      type: Boolean,
      attribute: 'respect-reduced-motion',
    },
  };

  declare width: string | number | null;
  declare height: string | number | null;
  declare minWidth: string | number | null;
  declare maxWidth: string | number | null;
  declare minHeight: string | number | null;
  declare maxHeight: string | number | null;
  declare handles: string | string[] | null;
  declare axis: 'both' | 'horizontal' | 'vertical';
  declare step: number;
  declare largeStep: number;
  declare snapPoints: number[];
  declare snapThreshold: number;
  declare aspectRatio: string | number | null;
  declare constrainToParent: boolean;
  declare disabled: boolean;
  declare storageKey: string;
  declare presets: WarResizableBoxPreset[];
  declare variant: 'bordered' | 'card' | 'ghost';
  declare handleStyle: 'line' | 'grip' | 'subtle';
  declare showSizeBadge: 'never' | 'while-resizing' | 'always';
  declare unstyled: boolean;
  declare animated: boolean;
  declare respectReducedMotion: boolean;

  /** Size set by the user, in pixels; null while the properties rule. */
  private chosen: WarResizableBoxSize | null = null;
  private shift = { x: 0, y: 0 };
  private resizing = false;
  private initial: { width: string; height: string } | null = null;
  private drag: {
    handle: WarResizableBoxHandle;
    startX: number;
    startY: number;
    from: WarResizableBoxSize;
    shift: { x: number; y: number };
    pointerId: number;
    source: Source;
  } | null = null;
  private sizes: ResizeObserver | undefined;
  private polled = 0;
  private announceTimer = 0;
  private restored = false;

  constructor() {
    super();
    this.width = null;
    this.height = null;
    this.minWidth = null;
    this.maxWidth = null;
    this.minHeight = null;
    this.maxHeight = null;
    this.handles = 'e s se';
    this.axis = 'both';
    this.step = 1;
    this.largeStep = 10;
    this.snapPoints = [];
    this.snapThreshold = 8;
    this.aspectRatio = null;
    this.constrainToParent = false;
    this.disabled = false;
    this.storageKey = '';
    this.presets = [];
    this.variant = 'bordered';
    this.handleStyle = 'line';
    this.showSizeBadge = 'never';
    this.unstyled = false;
    this.animated = false;
    this.respectReducedMotion = true;
    this.constructed = true;
  }

  /** Properties the page set itself; the provider never overrides them. */
  private readonly explicit = new Set<string>();
  private constructed = false;
  private applyingProvider = false;

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: Parameters<WarKitElement['requestUpdate']>[2],
  ): void {
    if (
      this.constructed &&
      !this.applyingProvider &&
      typeof name === 'string' &&
      PROVIDED.includes(name as (typeof PROVIDED)[number])
    )
      this.explicit.add(name);
    super.requestUpdate(name, oldValue, options);
  }

  private readonly applyProvider = (): void => {
    const values = ratingProviderValues(this) as unknown as Record<
      string,
      unknown
    >;
    this.applyingProvider = true;
    for (const key of PROVIDED) {
      if (this.explicit.has(key) || values[key] === undefined) continue;
      (this as unknown as Record<string, unknown>)[key] = values[key];
    }
    this.applyingProvider = false;
  };

  // -------------------------------------------------------- lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    this.applyProvider();
    this.disposables.add(subscribeRatingConfig(this.applyProvider));
    // Sizes are applied before the first paint, so nothing shifts.
    this.initial ??= {
      width: this.width === null ? '' : String(this.width),
      height: this.height === null ? '' : String(this.height),
    };
    this.sync();
    if (typeof ResizeObserver !== 'undefined') {
      this.sizes = new ResizeObserver(() => this.requestUpdate());
      this.sizes.observe(this);
    } else {
      // Without ResizeObserver the badge follows window changes.
      globalThis.addEventListener?.('resize', this.onWindow);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.sizes?.disconnect();
    this.sizes = undefined;
    globalThis.removeEventListener?.('resize', this.onWindow);
    clearTimeout(this.announceTimer);
    this.endDrag(false);
  }

  private readonly onWindow = (): void => this.requestUpdate();

  protected override willUpdate(changed?: PropertyValues): void {
    super.willUpdate(changed);
    const storage = this.feature<typeof Storage>('storage');
    if (storage && !this.restored && this.storageKey) {
      this.restored = true;
      this.chosen = storage.restore(this.storageKey) ?? this.chosen;
    }
    this.sync();
  }

  private warnedDiagnostics = false;

  /** Accessibility and usage problems of this configuration, as data. */
  getConfigDiagnostics(): WarResizableBoxDiagnostic[] {
    const found: WarResizableBoxDiagnostic[] = [];
    if (!this.label)
      found.push({
        code: 'no-label',
        message:
          'set a label so the group has a name that tells it apart from other resizable boxes.',
      });
    if (
      this.activeHandles.length &&
      this.minWidth === null &&
      this.maxWidth === null &&
      this.minHeight === null &&
      this.maxHeight === null
    )
      found.push({
        code: 'no-bounds',
        message:
          'set min and max sizes so the box cannot be resized to nothing or past its container.',
      });
    if (this.activeHandles.length && !(this.step > 0))
      found.push({
        code: 'no-keyboard-step',
        message: 'set a positive step so the keyboard can resize the box.',
      });
    return found;
  }

  protected override updated(changed: PropertyValues): void {
    if (!this.warnedDiagnostics && this.hasUpdated) {
      this.warnedDiagnostics = true;
      for (const diagnostic of this.getConfigDiagnostics()) {
        devWarn('war-resizable-box', diagnostic.message);
        this.send('dev-warning', diagnostic);
      }
    }
    super.updated(changed);
    this.toggleAttribute('data-war-resizing', this.resizing);
    this.setAttribute('data-war-variant', this.variant);
    this.setAttribute('data-war-handles', this.activeHandles.join(' '));
  }

  // ------------------------------------------------------------ sizes

  private context(axis: 'x' | 'y'): WarResizableBoxContext {
    const view = this.ownerDocument.defaultView;
    const root = view?.getComputedStyle(this.ownerDocument.documentElement);
    const own = view?.getComputedStyle(this);
    const parent = this.parentElement ?? this.ownerDocument.body;
    return {
      rem: parseFloat(root?.fontSize ?? '16') || 16,
      em: parseFloat(own?.fontSize ?? '16') || 16,
      viewportWidth: view?.innerWidth ?? 0,
      viewportHeight: view?.innerHeight ?? 0,
      parent: axis === 'x' ? parent.clientWidth : parent.clientHeight,
    };
  }

  private px(
    value: string | number | null,
    axis: 'x' | 'y',
  ): number | undefined {
    return boxLengthToPixels(value, this.context(axis));
  }

  private get ratio(): number {
    return boxParseRatio(this.aspectRatio);
  }

  private bounds(): WarResizableBoxSizeOptions {
    let maxWidth = this.px(this.maxWidth, 'x') ?? Infinity;
    let maxHeight = this.px(this.maxHeight, 'y') ?? Infinity;
    if (this.constrainToParent && this.parentElement) {
      const parent = this.parentElement;
      const box = this.getBoundingClientRect();
      const outer = parent.getBoundingClientRect();
      const room = (edge: number, size: number) => Math.max(size, edge);
      maxWidth = Math.min(
        maxWidth,
        room(outer.right - box.left - this.shift.x, 0),
      );
      maxHeight = Math.min(
        maxHeight,
        room(outer.bottom - box.top - this.shift.y, 0),
      );
      if (!this.parentElement.clientHeight)
        maxHeight = this.px(this.maxHeight, 'y') ?? Infinity;
    }
    return {
      minWidth: this.px(this.minWidth, 'x') ?? 0,
      maxWidth,
      minHeight: this.px(this.minHeight, 'y') ?? 0,
      maxHeight,
      ratio: this.ratio,
      stepSize: 0,
      snapPoints: this.snapPoints,
      snapThreshold: this.snapThreshold,
    };
  }

  /** Writes the size to the element, so layout never waits for rendering. */
  private sync(): void {
    const css = (value: string | number | null): string =>
      value === null || value === ''
        ? ''
        : typeof value === 'number'
          ? `${value}px`
          : /^\s*-?\d*\.?\d+\s*$/.test(value)
            ? `${value.trim()}px`
            : value;
    // The server-side DOM shim has no CSSOM; sizing is applied after hydration.
    const style = this.style as CSSStyleDeclaration | undefined;
    if (!style) return;
    if (this.chosen) {
      style.inlineSize = `${this.chosen.width}px`;
      style.blockSize = `${this.chosen.height}px`;
    } else {
      style.inlineSize = css(this.width);
      style.blockSize = css(this.height);
    }
    style.minInlineSize = css(this.minWidth);
    style.maxInlineSize = css(this.maxWidth);
    style.minBlockSize = css(this.minHeight);
    style.maxBlockSize = css(this.maxHeight);
    style.translate =
      this.shift.x || this.shift.y ? `${this.shift.x}px ${this.shift.y}px` : '';
  }

  getSize(): WarResizableBoxSize {
    const rect = this.getBoundingClientRect();
    return {
      width: Math.round(rect.width * 100) / 100,
      height: Math.round(rect.height * 100) / 100,
    };
  }

  getWidth(): number {
    return this.getSize().width;
  }

  getHeight(): number {
    return this.getSize().height;
  }

  isResizing(): boolean {
    return this.resizing;
  }

  /** Sets the size in pixels or any CSS length, within the bounds. */
  setSize(
    width: number | string,
    height: number | string,
    source: Source = 'api',
  ): WarResizableBoxSize {
    const w = this.px(width, 'x');
    const h = this.px(height, 'y');
    const now = this.getSize();
    const next = boxConstrain(
      w ?? now.width,
      h ?? now.height,
      this.bounds(),
      'both',
    );
    return this.commit(next, source, { x: 0, y: 0 }, true);
  }

  private commit(
    next: WarResizableBoxSize,
    source: Source,
    delta: { x: number; y: number },
    final: boolean,
    handle = '',
  ): WarResizableBoxSize {
    this.chosen = { width: next.width, height: next.height };
    this.sync();
    this.requestUpdate();
    this.send('resize', {
      ...next,
      deltaX: delta.x,
      deltaY: delta.y,
      source,
      handle,
    });
    if (final) {
      this.persist();
      this.send('resize-end', { ...next, source, handle });
    }
    return next;
  }

  /** Returns to the size the box started with. */
  resetSize(): void {
    this.chosen = null;
    this.shift = { x: 0, y: 0 };
    this.width = this.initial?.width || null;
    this.height = this.initial?.height || null;
    this.sync();
    this.requestUpdate();
    const size = this.getSize();
    this.send('resize', {
      ...size,
      deltaX: 0,
      deltaY: 0,
      source: 'reset',
      handle: '',
    });
    this.send('resize-end', { ...size, source: 'reset', handle: '' });
    this.persist();
  }

  applyPreset(name: string): boolean {
    const preset = this.presets.find((p) => p.name === name);
    if (!preset) return false;
    this.setSize(preset.width, preset.height, 'preset');
    return true;
  }

  getHandles(): WarResizableBoxHandle[] {
    return this.activeHandles;
  }

  /** Forgets the saved size; loads the storage feature on first use. */
  async clearSavedSize(): Promise<void> {
    const storage = await loadFeature<typeof Storage>(this, 'storage');
    if (this.storageKey) storage?.clear(this.storageKey);
  }

  private persist(): void {
    if (!this.storageKey) return;
    const storage = this.feature<typeof Storage>('storage');
    if (storage) storage.save(this.storageKey, this.getSize());
    else
      void loadFeature<typeof Storage>(this, 'storage').then(
        (module) => module?.save(this.storageKey, this.getSize()),
      );
  }

  private get activeHandles(): WarResizableBoxHandle[] {
    const rtl = this.direction === 'rtl';
    const list = boxParseHandles(this.handles, this.axis);
    return list.map((h) =>
      rtl && this.handles === 'e s se' ? (h === 'se' ? 'sw' : h) : h,
    );
  }

  // ---------------------------------------------------------- pointer

  private direct(
    handle: WarResizableBoxHandle,
    dx: number,
    dy: number,
  ): { dw: number; dh: number } {
    return {
      dw: handle.includes('e') ? dx : handle.includes('w') ? -dx : 0,
      dh: handle.includes('s') ? dy : handle.includes('n') ? -dy : 0,
    };
  }

  private begin(event: PointerEvent, handle: WarResizableBoxHandle): void {
    if (this.disabled || event.button > 0) return;
    if (!this.send('resize-start', { handle, ...this.getSize() }, true)) return;
    const target = event.currentTarget as HTMLElement;
    try {
      target.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointers cannot be captured.
    }
    this.drag = {
      handle,
      startX: event.clientX,
      startY: event.clientY,
      from: this.getSize(),
      shift: { ...this.shift },
      pointerId: event.pointerId,
      source: event.pointerType === 'touch' ? 'touch' : 'pointer',
    };
    this.resizing = true;
    this.ownerDocument.addEventListener('selectstart', this.noSelect);
    this.ownerDocument.addEventListener('keydown', this.onEscape, true);
    this.requestUpdate();
    event.preventDefault();
  }

  private readonly noSelect = (event: Event): void => event.preventDefault();

  private pendingMove: PointerEvent | undefined;
  private moveFrame = 0;

  /** Pointer moves are applied at most once per frame; the latest position wins. */
  private move(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    this.pendingMove = event;
    const view = this.ownerDocument.defaultView;
    if (!view?.requestAnimationFrame) {
      this.flushMove();
      return;
    }
    this.moveFrame ||= view.requestAnimationFrame(() => {
      this.moveFrame = 0;
      this.flushMove();
    });
  }

  private flushMove(): void {
    const event = this.pendingMove;
    this.pendingMove = undefined;
    if (this.moveFrame) {
      this.ownerDocument.defaultView?.cancelAnimationFrame(this.moveFrame);
      this.moveFrame = 0;
    }
    if (event) this.applyMove(event);
  }

  private applyMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const rtl = this.direction === 'rtl';
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    const { dw, dh } = this.direct(drag.handle, dx, dy);
    const lead =
      dw && !dh
        ? 'width'
        : dh && !dw
          ? 'height'
          : Math.abs(dw) >= Math.abs(dh)
            ? 'width'
            : 'height';
    const options = {
      ...this.bounds(),
      stepSize: this.step > 1 ? this.step : 0,
    };
    const next = boxConstrain(
      drag.from.width + dw,
      drag.from.height + dh,
      options,
      lead,
    );
    // The edge that does not match the flow anchor has to move the box.
    const moveX = drag.handle.includes(rtl ? 'e' : 'w')
      ? drag.from.width - next.width
      : 0;
    const moveY = drag.handle.includes('n')
      ? drag.from.height - next.height
      : 0;
    this.shift = {
      x: drag.shift.x + moveX * (rtl ? -1 : 1),
      y: drag.shift.y + moveY,
    };
    this.commit(next, drag.source, { x: dx, y: dy }, false, drag.handle);
  }

  private finish(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    this.flushMove();
    this.endDrag(true);
  }

  private endDrag(emit: boolean): void {
    this.pendingMove = undefined;
    const drag = this.drag;
    this.drag = null;
    this.ownerDocument.removeEventListener('selectstart', this.noSelect);
    this.ownerDocument.removeEventListener('keydown', this.onEscape, true);
    if (!drag) return;
    this.resizing = false;
    if (emit) {
      this.persist();
      this.send('resize-end', {
        ...this.getSize(),
        source: drag.source,
        handle: drag.handle,
      });
    }
    this.requestUpdate();
  }

  private readonly onEscape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.drag) return;
    const drag = this.drag;
    this.chosen = { ...drag.from };
    this.shift = { ...drag.shift };
    this.sync();
    this.send('resize-cancel', { ...drag.from, handle: drag.handle });
    this.endDrag(false);
    this.send('resize-end', {
      ...drag.from,
      source: drag.source,
      handle: drag.handle,
      cancelled: true,
    });
  };

  private key(event: KeyboardEvent, handle: WarResizableBoxHandle): void {
    if (this.disabled) return;
    const amount = (event.shiftKey ? this.largeStep : this.step) || 1;
    const map: Record<string, [number, number]> = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    };
    if (event.key === 'Home' || event.key === 'End') {
      const b = this.bounds();
      const now = this.getSize();
      event.preventDefault();
      const horizontal = handle.includes('e') || handle.includes('w');
      const goal =
        event.key === 'Home'
          ? horizontal
            ? b.minWidth
            : b.minHeight
          : horizontal
            ? b.maxWidth
            : b.maxHeight;
      if (Number.isFinite(goal))
        this.keyed(
          horizontal ? goal : now.width,
          horizontal ? now.height : goal,
          horizontal ? 'width' : 'height',
        );
      return;
    }
    const vector = map[event.key];
    if (!vector) return;
    event.preventDefault();
    const now = this.getSize();
    const [vx, vy] = vector;
    const horizontal = handle.includes('e') || handle.includes('w');
    const vertical = handle.includes('n') || handle.includes('s');
    // The arrow always grows or shrinks the dimension the handle controls.
    let w = now.width;
    let h = now.height;
    if (horizontal && vx) w += (handle.includes('w') ? -vx : vx) * amount;
    if (vertical && vy) h += (handle.includes('n') ? -vy : vy) * amount;
    if (w === now.width && h === now.height) return;
    this.keyed(w, h, w !== now.width ? 'width' : 'height');
  }

  private keyed(width: number, height: number, lead: 'width' | 'height'): void {
    const now = this.getSize();
    const next = boxConstrain(width, height, this.bounds(), lead);
    this.commit(
      next,
      'keyboard',
      { x: next.width - now.width, y: next.height - now.height },
      true,
    );
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      const size = this.getSize();
      this.speak(
        this.text('resiAnnounce', {
          width: this.format(Math.round(size.width)),
          height: this.format(Math.round(size.height)),
        }),
      );
    }, 150);
  }

  // ----------------------------------------------------------- render

  override asText(): string[] {
    const size = this.getSize();
    return [
      this.text('resiSize', {
        width: this.format(Math.round(size.width)),
        height: this.format(Math.round(size.height)),
      }),
    ];
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('resiKeyResize'),
      'Shift+Arrow keys': this.text('resiKeyLarge'),
      'Home / End': this.text('resiKeyLimits'),
      Escape: this.text('resiKeyCancel'),
    };
  }

  private handle(name: WarResizableBoxHandle): TemplateResult {
    const size = this.getSize();
    const horizontal = name.includes('e') || name.includes('w');
    return html`<button
      type="button"
      class="handle ${name}"
      part="handle handle-${name}"
      role="separator"
      aria-orientation=${horizontal && name.length === 1 ? 'vertical' : 'horizontal'}
      aria-label=${this.text('resiHandle', { edge: this.text(NAMES[name]!) })}
      aria-valuetext=${this.text('resiSize', { width: this.format(Math.round(size.width)), height: this.format(Math.round(size.height)) })}
      aria-valuenow=${Math.round(horizontal ? size.width : size.height)}
      ?data-active=${this.drag?.handle === name}
      ?disabled=${this.disabled}
      @pointerdown=${(e: PointerEvent) => this.begin(e, name)}
      @pointermove=${(e: PointerEvent) => this.move(e)}
      @pointerup=${(e: PointerEvent) => this.finish(e)}
      @pointercancel=${(e: PointerEvent) => this.finish(e)}
      @keydown=${(e: KeyboardEvent) => this.key(e, name)}
      @dblclick=${() => {
        if (!this.disabled) this.resetSize();
      }}
    ></button>`;
  }

  protected override render(): TemplateResult {
    const size = this.getSize();
    const reduced =
      this.motion === 'reduce' ||
      (this.respectReducedMotion &&
        this.motion === 'auto' &&
        (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
          false));
    const badge =
      this.showSizeBadge === 'always' ||
      (this.showSizeBadge === 'while-resizing' && this.resizing);
    return this.kit(
      html`<div
          class="box ${this.animated && !reduced && !this.resizing ? 'animated' : ''}"
          part="container"
          data-variant=${this.variant}
          data-handle-style=${this.handleStyle}
          ?data-unstyled=${this.unstyled}
          role="group"
          aria-label=${this.label || this.text('resiLabel')}
          aria-disabled=${this.disabled ? 'true' : nothing}
        >
          <div part="content"><slot></slot></div>
          ${this.activeHandles.map((name) => this.handle(name))}
          ${
            badge
              ? html`<span part="badge" aria-hidden="true"
                  >${this.format(Math.round(size.width))} ×
                  ${this.format(Math.round(size.height))}</span
                >`
              : nothing
          }
        </div>
        ${this.renderExtras()}`,
    );
  }
}

defineWarElement('resizable-box', WarResizableBox);

declare global {
  interface HTMLElementTagNameMap {
    'war-resizable-box': WarResizableBox;
  }
}
