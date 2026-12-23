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

  /** Starts a handle drag, loading the drag feature on first use. */
  private handleDragStart(event: PointerEvent, handle: WarResizableBoxHandle, target: HTMLElement): void {
    if (!event.button) event.preventDefault();
    handleFeatureCall<DragFeature>(this, 'drag', (feature) => feature.handleDragStart(this as never, event, handle, target));
  }

  /** Passes a pointer move to the loaded drag feature. */
  private handleDragMove(event: PointerEvent): void {
    featureModule<DragFeature>(this, 'drag')?.handleDragMove(this as never, event);
  }

  /** Ends the drag after its deferred start, so a tap that ends before the feature loads still finishes. */
  private handleDragEnd(event: PointerEvent): void {
    handleFeatureCall<DragFeature>(this, 'drag', (feature) => feature.handleDragEnd(this as never, event));
  }

  /** Stops a running drag when the box disconnects. */
  private handleDragStop(emit: boolean): void {
    featureModule<DragFeature>(this, 'drag')?.handleDragStop(this as never, emit);
  }
}
