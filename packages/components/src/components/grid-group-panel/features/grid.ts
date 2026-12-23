/**
 * Grid (`grid`): the grouping panel bound to a grid's headless grouping API,
 * with drag, touch and keyboard moves.
 */
import { nothing } from 'lit';
import {
  getFeatureController,
  type WarFeatureController,
} from '../../../base/features.js';
import { GridGroupPanelController } from '../grid-group-panel-controller.js';
import { renderGroupPanel } from '../grid-group-panel-template.js';
import type { WarGridGroupPanel } from '../war-grid-group-panel.js';

/** Renders the panel of one host, or nothing until its controller exists. */
export function render(host: WarGridGroupPanel): unknown {
  const controller = getFeatureController<GridGroupPanelController>(
    host,
    'grid',
  );
  return controller ? renderGroupPanel(controller) : nothing;
}

/** Creates the per-host behaviour of the panel. */
export function createController(
  host: WarGridGroupPanel,
): WarFeatureController {
  return new GridGroupPanelController(host);
}
