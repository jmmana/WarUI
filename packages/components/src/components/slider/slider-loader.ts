import type { WarSlider } from './war-slider.js';

/**
 * Lazily imports `WarSlider` via dynamic `import()` and registers it under the
 * default or custom tag/prefix, safe for code-splitting and CDN ESM usage.
 */
export async function loadWarSlider(
  options: {
    tagName?: string;
    prefix?: string;
    registry?: CustomElementRegistry;
  } = {},
): Promise<typeof WarSlider> {
  const mod = await import('./war-slider.js');
  const tag = options.tagName
    ? options.tagName
    : options.prefix
      ? `${options.prefix}-slider`
      : 'war-slider';
  mod.registerWarSliderAs(tag, { registry: options.registry });
  return mod.WarSlider;
}
