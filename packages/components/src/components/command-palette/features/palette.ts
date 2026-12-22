/**
 * The palette itself (loaded on the first opening): the modal layer, the
 * search and the grouped result list.
 */
import type { TemplateResult } from 'lit';
import { getFeatureController } from '../../../base/features.js';
import type { WarCommandPalette } from '../war-command-palette.js';
import { PaletteController } from '../palette-controller.js';
import { renderPalette } from '../palette-render.js';

export { paletteStyles as styles } from '../palette-styles.js';

/** Creates the behaviour of one palette. */
export function createController(host: WarCommandPalette): PaletteController {
  return new PaletteController(host);
}

/** Renders the status, the error and the result list. */
export function render(
  host: WarCommandPalette,
  locale: string,
): TemplateResult | undefined {
  const controller = getFeatureController<PaletteController>(host, 'palette');
  return controller && renderPalette(controller, locale);
}
