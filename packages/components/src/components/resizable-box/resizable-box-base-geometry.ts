import { type WarResizableBoxContext, boxLengthToPixels, boxParseRatio, type WarResizableBoxSizeOptions } from './resizable-box-model.js';
import type { WarResizableBoxSize } from './resizable-box-types.js';
import { getResizableBoxHost } from './resizable-box-host.js';
import { ResizableBoxBaseProvider } from './resizable-box-base-provider.js';

/** Bounds, ratio and size reading of the resizable box. */
export abstract class ResizableBoxBaseGeometry extends ResizableBoxBaseProvider {
  // ------------------------------------------------------------ sizes

  /** Stays in the core because the public API reads context synchronously. @exception sync-public-contract */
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


  /** Stays in the core because the public API reads px synchronously. @exception sync-public-contract */
  private px(
    value: string | number | null,
    axis: 'x' | 'y',
  ): number | undefined {
    return boxLengthToPixels(value, this.context(axis));
  }


  /** Stays in the core because the public API reads ratio synchronously. @exception sync-public-contract */
  private get ratio(): number {
    const host = getResizableBoxHost(this);
    return boxParseRatio(host.aspectRatio);
  }


  /** Stays in the core because the public API reads bounds synchronously. @exception sync-public-contract */
  private bounds(): WarResizableBoxSizeOptions {
    const host = getResizableBoxHost(this);
    let maxWidth = this.px(host.maxWidth, 'x') ?? Infinity;
    let maxHeight = this.px(host.maxHeight, 'y') ?? Infinity;
    if (host.constrainToParent && this.parentElement) {
      const parent = this.parentElement;
      const box = this.getBoundingClientRect();
      const outer = parent.getBoundingClientRect();
      const room = (edge: number, size: number) => Math.max(size, edge);
      maxWidth = Math.min(
        maxWidth,
        room(outer.right - box.left - host.shift.x, 0),
      );
      maxHeight = Math.min(
        maxHeight,
        room(outer.bottom - box.top - host.shift.y, 0),
      );
      if (!this.parentElement.clientHeight)
        maxHeight = this.px(host.maxHeight, 'y') ?? Infinity;
    }
    return {
      minWidth: this.px(host.minWidth, 'x') ?? 0,
      maxWidth,
      minHeight: this.px(host.minHeight, 'y') ?? 0,
      maxHeight,
      ratio: this.ratio,
      stepSize: 0,
      snapPoints: host.snapPoints,
      snapThreshold: host.snapThreshold,
    };
  }


  /** Writes the size to the element, so layout never waits for rendering. @exception default-path */
  private sync(): void {
    const host = getResizableBoxHost(this);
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
    if (host.chosen) {
      style.inlineSize = `${host.chosen.width}px`;
      style.blockSize = `${host.chosen.height}px`;
    } else {
      style.inlineSize = css(host.width);
      style.blockSize = css(host.height);
    }
    style.minInlineSize = css(host.minWidth);
    style.maxInlineSize = css(host.maxWidth);
    style.minBlockSize = css(host.minHeight);
    style.maxBlockSize = css(host.maxHeight);
    style.translate =
      host.shift.x || host.shift.y ? `${host.shift.x}px ${host.shift.y}px` : '';
  }


  /** Returns the rounded width and height of the box. @exception default-path */
  getSize(): WarResizableBoxSize {
    const rect = this.getBoundingClientRect();
    return {
      width: Math.round(rect.width * 100) / 100,
      height: Math.round(rect.height * 100) / 100,
    };
  }


  /** Stays in the core because the public API reads getWidth synchronously. @exception sync-public-contract */
  getWidth(): number {
    return this.getSize().width;
  }


  /** Stays in the core because the public API reads getHeight synchronously. @exception sync-public-contract */
  getHeight(): number {
    return this.getSize().height;
  }


  /** Stays in the core because the public API reads isResizing synchronously. @exception sync-public-contract */
  isResizing(): boolean {
    const host = getResizableBoxHost(this);
    return host.resizing;
  }
}
