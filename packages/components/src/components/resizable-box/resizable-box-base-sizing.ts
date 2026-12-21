import type { Source, WarResizableBoxSize } from './resizable-box-types.js';
import { boxConstrain, type WarResizableBoxHandle, boxParseHandles } from './resizable-box-model.js';
import { getResizableBoxHost } from './resizable-box-host.js';
import { ResizableBoxBaseGeometry } from './resizable-box-base-geometry.js';

/** Size changes, presets and persistence of the resizable box. */
export abstract class ResizableBoxBaseSizing extends ResizableBoxBaseGeometry {
  /** Sets the size in pixels or any CSS length, within the bounds. @exception sync-public-contract */
  setSize(
    width: number | string,
    height: number | string,
    source: Source = 'api',
  ): WarResizableBoxSize {
    const host = getResizableBoxHost(this);
    const w = host.px(width, 'x');
    const h = host.px(height, 'y');
    const now = this.getSize();
    const next = boxConstrain(
      w ?? now.width,
      h ?? now.height,
      host.bounds(),
      'both',
    );
    return this.commit(next, source, { x: 0, y: 0 }, true);
  }


  /** Applies a size and emits its events for the public `setSize()` and `resetSize()` methods. @exception sync-public-contract */
  private commit(
    next: WarResizableBoxSize,
    source: Source,
    delta: { x: number; y: number },
    final: boolean,
    handle = '',
  ): WarResizableBoxSize {
    const host = getResizableBoxHost(this);
    host.chosen = { width: next.width, height: next.height };
    host.sync();
    host.requestUpdate();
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


  /** Returns to the size the box started with. @exception sync-public-contract */
  resetSize(): void {
    const host = getResizableBoxHost(this);
    host.chosen = null;
    host.shift = { x: 0, y: 0 };
    host.width = host.initial?.width || null;
    host.height = host.initial?.height || null;
    host.sync();
    host.requestUpdate();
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


  /** Stays in the core because the public API reads applyPreset synchronously. @exception sync-public-contract */
  applyPreset(name: string): boolean {
    const host = getResizableBoxHost(this);
    const preset = host.presets.find((p) => p.name === name);
    if (!preset) return false;
    this.setSize(preset.width, preset.height, 'preset');
    return true;
  }


  /** Stays in the core because the public API reads getHandles synchronously. @exception sync-public-contract */
  getHandles(): WarResizableBoxHandle[] {
    return this.activeHandles;
  }


  /** Stays in the core because the public API reads clearSavedSize synchronously. @exception sync-public-contract */
  clearSavedSize(): void {
    const host = getResizableBoxHost(this);
    if (host.storageKey)
      try {
        localStorage.removeItem(`war-resizable-box:${host.storageKey}`);
      } catch {
        // Storage may be blocked.
      }
  }


  /** Saves the size for the public `setSize()` and `clearSavedSize()` methods. @exception sync-public-contract */
  private persist(): void {
    const host = getResizableBoxHost(this);
    if (!host.storageKey) return;
    try {
      localStorage.setItem(
        `war-resizable-box:${host.storageKey}`,
        JSON.stringify(this.getSize()),
      );
    } catch {
      // Storage may be blocked.
    }
  }


  /** Lists the handles to render, mirrored in right-to-left layouts. @exception default-path */
  private get activeHandles(): WarResizableBoxHandle[] {
    const host = getResizableBoxHost(this);
    const rtl = this.direction === 'rtl';
    const list = boxParseHandles(host.handles, host.axis);
    return list.map((h) =>
      rtl && host.handles === 'e s se' ? (h === 'se' ? 'sw' : h) : h,
    );
  }
}
