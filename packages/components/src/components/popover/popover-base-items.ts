import '@floating-ui/dom';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as Drag from './features/drag.js';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseReporting } from './popover-base-reporting.js';

/** Drag and arrow-key stubs of the popover. */
export abstract class WarPopoverBaseItems extends WarPopoverBaseReporting {
  private readonly handleDrag = (event: PointerEvent): void => {
    handleFeatureCall<typeof Drag>(this, 'drag', (feature) =>
      feature.handleDrag(getPopoverHost(this), event),
    );
  };
  private readonly handleMoveKey = (event: KeyboardEvent): void => {
    if (!this.movable) return;
    handleFeatureCall<typeof Drag>(this, 'drag', (feature) =>
      feature.handleMoveKey(getPopoverHost(this), event),
    );
  };
}
