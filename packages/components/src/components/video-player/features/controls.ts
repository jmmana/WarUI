/** The control bar, auto-hide and keyboard shortcuts. */
import type { TemplateResult } from 'lit';
import { getFeatureController } from '../../../base/features.js';
import { ControlsController } from '../controls-controller.js';
import { renderControlBar } from '../controls-render.js';
import type { WarVideoPlayer } from '../war-video-player.js';

export { controlsStyles as styles } from '../controls-styles.js';
export { handleShortcutKey } from '../controls-keys.js';

/** Creates the auto-hide and pointer behaviour of one player. */
export function createController(host: WarVideoPlayer): ControlsController {
  return new ControlsController(host);
}

/** Renders the control bar. */
export function render(host: WarVideoPlayer): TemplateResult | undefined {
  const controller = getFeatureController<ControlsController>(host, 'controls');
  return controller && renderControlBar(controller);
}
