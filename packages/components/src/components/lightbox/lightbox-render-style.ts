import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

/** Builds the inline style string of CSS custom properties for the dialog. */
export function createDialogStyle(host: LightboxHost): string {
  const brand = host.brand
    ? (host.constructor as unknown as typeof WarLightbox).createTheme({
        color: host.brand,
      }).tokens
    : {};
  return [
    ...Object.entries(brand).map(([k, v]) => `${k}:${v}`),
    `--war-lightbox-duration:${host.duration}ms`,
    `--war-lightbox-easing:${host.easing}`,
    `--war-lightbox-fit:${host.fit}`,
    host.backdrop ? `--war-lightbox-backdrop:${host.backdrop}` : '',
    host.backdropOpacity === null
      ? ''
      : `--war-lightbox-backdrop-opacity:${host.backdropOpacity}`,
    host.zIndex === null ? '' : `z-index:${host.zIndex}`,
    host.padding ? `--war-lightbox-padding:${host.padding}` : '',
    `--war-lightbox-ambient-blur:${host.ambientBlur}px`,
    host.thumbSize ? `--war-lightbox-thumb-size:${host.thumbSize}px` : '',
    host.watermarkOpacity === null
      ? ''
      : `--war-lightbox-watermark-opacity:${host.watermarkOpacity}`,
    host.fontScale ? `--war-lightbox-font-scale:${host.fontScale}` : '',
    host.lineHeight ? `--war-lightbox-line-height:${host.lineHeight}` : '',
    host.writingMode !== 'horizontal-tb'
      ? `--war-lightbox-writing-mode:${host.writingMode}`
      : '',
  ]
    .filter(Boolean)
    .join(';');
}
