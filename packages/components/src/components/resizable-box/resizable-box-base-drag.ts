import type { WarResizableBoxHandle } from './resizable-box-model.js';
import { getResizableBoxHost } from './resizable-box-host.js';
import { featureModule } from '../../base/features.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import { ResizableBoxBaseSizing } from './resizable-box-base-sizing.js';

type DragFeature = typeof import('./features/drag.js');

/** Pointer drag of the resizable box; the drag itself lives in the lazy `drag` feature. */
export abstract class ResizableBoxBaseDrag extends ResizableBoxBaseSizing {
  /** Requests a re-render when the window changes. @exception default-path */
  private readonly onWindow = (): void => getResizableBoxHost(this).requestUpdate();

  private handleDragStart(event: PointerEvent, handle: WarResizableBoxHandle, target: HTMLElement): void {
    handleFeatureCall<DragFeature>(this, 'drag', (feature) => feature.handleDragStart(this as never, event, handle, target));
  }

  private handleDragMove(event: PointerEvent): void {
    featureModule<DragFeature>(this, 'drag')?.handleDragMove(this as never, event);
  }

  private handleDragEnd(event: PointerEvent): void {
    featureModule<DragFeature>(this, 'drag')?.handleDragEnd(this as never, event);
  }

  private handleDragStop(emit: boolean): void {
    featureModule<DragFeature>(this, 'drag')?.handleDragStop(this as never, emit);
  }
}
