// Static metadata and registration helpers.
import { BarChartPropsA } from './bar-chart-props-a.js';
import { buildInfo, deprecations, migrateOptions, stability, version } from './bar-chart-warnings.js';
import * as demo from './bar-chart-demo.js';
import { createStyleElement, trustedHtml } from './bar-chart-csp.js';
import { customModes, type InteractionModeFn } from './bar-chart-modes.js';
import { registerScale } from './bar-chart-scales.js';

/** Static metadata and registration helpers. */
export class BarChartStatics extends BarChartPropsA {
  /** Version, stamped at release. */
  static readonly version = version;

  static readonly buildInfo = buildInfo;

  /** Every active deprecation with its lifecycle metadata. */
  static readonly deprecations = deprecations;

  static readonly stability = stability;

  /** Rewrites deprecated option names to their replacements. */
  static migrateOptions = migrateOptions;

  /** Adds a value scale usable as `valueAxis.type`. */
  static registerScale = registerScale;

  /** Demo control schema, code generator and shareable URL state. */
  static demo = demo;

  /** Style element carrying the nonce, or undefined when injection is off. */
  static createStyle = createStyleElement;

  /** Tooltip markup as a Trusted Types value, or a text fallback result. */
  static trustedHtml = trustedHtml;

  /** Adds an interaction mode usable as `interaction.mode` or `tooltip.mode`. */
  static registerInteractionMode(name: string, fn: InteractionModeFn): void {
    customModes.set(name, fn);
  }

  /** License of this component. No key is read or needed. */
  static readonly license = 'Apache-2.0';
}
