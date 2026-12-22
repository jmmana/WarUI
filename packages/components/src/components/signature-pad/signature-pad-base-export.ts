import type * as Export from './features/export.js';
import { loadFeature } from '../../base/features.js';
import { type WarSignaturePadInk, strokeBounds, strokeMarkup } from './signature-model.js';
import type { WarSignaturePadExport } from './signature-pad-types.js';
import { SVG_NS } from './signature-pad-values.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseValidation } from './signature-pad-base-validation.js';

/** Export of the signature pad as SVG, image, blob and metadata. */
export abstract class SignaturePadBaseExport extends SignaturePadBaseValidation {
  /**
   * @exception sync-public-contract: runs inside the public synchronous toSVG().
   */
  private get ink(): WarSignaturePadInk {
    const host = getSignaturePadHost(this);
    return {
      smoothing: host.smoothing,
      velocity: host.velocity,
      pressure: host.pressure,
      minWidth: host.minWidth,
      maxWidth: host.maxWidth,
    };
  }


  /**
   * Where the ink sits, so a document can place it.
   * @exception sync-public-contract: public synchronous method of war-signature-pad that returns its result.
   */
  placement(padding = 8): {
    x: number;
    y: number;
    width: number;
    height: number;
  } {
    const host = getSignaturePadHost(this);
    const b = strokeBounds(host.strokes);
    return b
      ? {
          x: Math.floor(b.x - padding),
          y: Math.floor(b.y - padding),
          width: Math.ceil(b.width + padding * 2),
          height: Math.ceil(b.height + padding * 2),
        }
      : { x: 0, y: 0, width: host.padWidth, height: host.padHeight };
  }


  /**
   * @exception sync-public-contract: runs inside the public synchronous toSVG().
   */
  private stampText(): string {
    const host = getSignaturePadHost(this);
    const date = host.signedAt ? this.format(new Date(host.signedAt)) : '';
    return [host.signer, host.role_, date, host.location_]
      .filter(Boolean)
      .join(', ');
  }


  /**
   * The signature as vector markup.
   * @exception sync-public-contract: public synchronous method of war-signature-pad that returns its result.
   */
  toSVG(options: WarSignaturePadExport = {}): string {
    const host = getSignaturePadHost(this);
    const box = options.trim
      ? this.placement(options.padding ?? 8)
      : { x: 0, y: 0, width: host.padWidth, height: host.padHeight };
    const stamp = options.stamp ? this.stampText() : '';
    const height = box.height + (stamp ? 24 : 0);
    const color = this.ownerDocument.defaultView
      ?.getComputedStyle(this)
      .getPropertyValue('color');
    const ink = host.strokes
      .map((s) => strokeMarkup(s, this.ink))
      .join('')
      .replaceAll('currentColor', color || 'currentColor');
    const scale = options.scale ?? 1;
    const safe = stamp.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
    return `<svg xmlns="${SVG_NS}" width="${box.width * scale}" height="${height * scale}" viewBox="${box.x} ${box.y} ${box.width} ${height}">${
      options.background
        ? `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${height}" fill="${host.background || 'Canvas'}"/>`
        : ''
    }${ink}${stamp ? `<text x="${box.x + 4}" y="${box.y + box.height + 16}" font-size="14">${safe}</text>` : ''}</svg>`;
  }


  /** Loads the export code, or throws: a failed load must never pass for a blank signature. */
  private async loadExport(): Promise<typeof Export> {
    const feature = await loadFeature<typeof Export>(this, 'export');
    if (!feature) throw new Error('war-signature-pad: the export code could not be loaded.');
    return feature;
  }


  /** PNG or JPEG data URL, drawn locally. */
  async toDataURL(
    type: 'image/png' | 'image/jpeg' | 'image/svg+xml' = 'image/png',
    options: WarSignaturePadExport & { quality?: number } = {},
  ): Promise<string> {
    // The ink is read now, so a later clear() does not change the picture.
    const markup = this.toSVG({
      ...options,
      background: options.background ?? type === 'image/jpeg',
    });
    const feature = await this.loadExport();
    return feature.formatDataUrl(this, markup, type, options.quality);
  }


  async toBlob(
    type: 'image/png' | 'image/jpeg' | 'image/svg+xml' = 'image/png',
    options: WarSignaturePadExport & { quality?: number } = {},
  ): Promise<Blob> {
    const [url, feature] = await Promise.all([this.toDataURL(type, options), this.loadExport()]);
    return feature.parseBlob(url, type);
  }


  /** Timing, device and a SHA-256 of the strokes, as evidence for the host. */
  async metadata(): Promise<{
    strokes: number;
    duration: number;
    pointerType: string;
    hash: string;
  }> {
    const { strokes, pointerType } = getSignaturePadHost(this);
    const feature = await this.loadExport();
    return feature.computeMetadata(strokes, pointerType);
  }


  async download(name = 'signature.svg'): Promise<void> {
    const type = name.endsWith('.png') ? 'image/png' : 'image/svg+xml';
    const [url, feature] = await Promise.all([this.toDataURL(type, { trim: true }), this.loadExport()]);
    feature.handleDownload(this.ownerDocument, url, name);
  }
}
