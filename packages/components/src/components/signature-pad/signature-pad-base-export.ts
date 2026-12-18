import { type WarSignaturePadInk, strokeBounds, strokeMarkup } from './signature-model.js';
import type { WarSignaturePadExport } from './signature-pad-types.js';
import { SVG_NS } from './signature-pad-values.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseValidation } from './signature-pad-base-validation.js';

/** Export of the signature pad as SVG, image, blob and metadata. */
export abstract class SignaturePadBaseExport extends SignaturePadBaseValidation {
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


  /** Where the ink sits, so a document can place it. */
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


  private stampText(): string {
    const host = getSignaturePadHost(this);
    const date = host.signedAt ? this.format(new Date(host.signedAt)) : '';
    return [host.signer, host.role_, date, host.location_]
      .filter(Boolean)
      .join(', ');
  }


  /** The signature as vector markup. */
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


  /** PNG or JPEG data URL, drawn locally. */
  async toDataURL(
    type: 'image/png' | 'image/jpeg' | 'image/svg+xml' = 'image/png',
    options: WarSignaturePadExport & { quality?: number } = {},
  ): Promise<string> {
    const markup = this.toSVG({
      ...options,
      background: options.background ?? type === 'image/jpeg',
    });
    const source = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    if (type === 'image/svg+xml') return source;
    const view = this.ownerDocument.defaultView!;
    const image = new view.Image();
    image.src = source;
    await image.decode();
    const canvas = this.ownerDocument.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')?.drawImage(image, 0, 0);
    return canvas.toDataURL(type, options.quality);
  }


  async toBlob(
    type: 'image/png' | 'image/jpeg' | 'image/svg+xml' = 'image/png',
    options: WarSignaturePadExport & { quality?: number } = {},
  ): Promise<Blob> {
    const url = await this.toDataURL(type, options);
    const comma = url.indexOf(',');
    const data = url.slice(comma + 1);
    const bytes = url.slice(0, comma).includes('base64')
      ? Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
      : new TextEncoder().encode(decodeURIComponent(data));
    return new Blob([bytes], { type });
  }


  /** Timing, device and a SHA-256 of the strokes, as evidence for the host. */
  async metadata(): Promise<{
    strokes: number;
    duration: number;
    pointerType: string;
    hash: string;
  }> {
    const host = getSignaturePadHost(this);
    const bytes = new TextEncoder().encode(JSON.stringify(host.strokes));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return {
      strokes: host.strokes.length,
      duration: host.strokes.reduce(
        (n, s) => n + (s.points.at(-1)?.[3] ?? 0),
        0,
      ),
      pointerType: host.pointerType,
      hash: [...new Uint8Array(digest)]
        .map((b) => b.toString(16).padStart(2, '0'))
        .join(''),
    };
  }


  async download(name = 'signature.svg'): Promise<void> {
    const type = name.endsWith('.png') ? 'image/png' : 'image/svg+xml';
    const link = this.ownerDocument.createElement('a');
    link.href = await this.toDataURL(type, { trim: true });
    link.download = name;
    link.click();
  }
}
