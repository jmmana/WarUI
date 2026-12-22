import '@floating-ui/dom';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as Drag from './features/drag.js';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseReporting } from './popover-base-reporting.js';

/** Drag and arrow-key stubs of the popover. */
export abstract class WarPopoverBaseItems extends WarPopoverBaseReporting {
  private readonly drag = (event: PointerEvent): void => {
    handleFeatureCall<typeof Drag>(this, 'drag', (feature) =>
      feature.drag(getPopoverHost(this), event),
    );
  };
  private readonly moveByKey = (event: KeyboardEvent): void => {
    if (!this.movable) return;
    handleFeatureCall<typeof Drag>(this, 'drag', (feature) =>
      feature.moveByKey(getPopoverHost(this), event),
    );
  };
}
