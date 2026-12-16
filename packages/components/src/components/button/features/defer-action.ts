/** Deferred action (`defer-action`): the handler runs only after the press has painted. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

/** Runs the activation after the next frame, or now when deferral is off. */
export function handleDeferredActivation(host: WarButton, run: () => void): void {
  const view = host.ownerDocument.defaultView;
  if (!host.deferAction || !view) run();
  else view.requestAnimationFrame(() => view.setTimeout(run));
}

/** Loads the activation feature this deferral plugs into. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
