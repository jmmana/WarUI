/**
 * GRID-A20-F38: PNG image export of the rendered grid.
 * The client path draws each tile through an injected renderer. The service path posts the
 * rendered HTML to the one URL the app configured and nothing else.
 */
export type ImageTheme =
  | 'light'
  | 'dark'
  | {
      readonly name: string;
      readonly tokens: Readonly<Record<string, string>>;
    };

export interface ImageExportOptions {
  readonly format: 'png';
  readonly scope?:
    'all' | 'visible' | { readonly from: number; readonly to: number };
  readonly theme?: ImageTheme;
  readonly scale?: number;
  /** Self-hosted headless browser endpoint. Without it the client renderer runs. */
  readonly serviceUrl?: string;
  /** Largest tile edge in device pixels. Bigger grids are split into several images. */
  readonly maxTilePixels?: number;
}

export interface ImageTile {
  readonly index: number;
  readonly fromRow: number;
  readonly toRow: number;
  readonly width: number;
  readonly height: number;
  readonly scale: number;
}

export interface ImageExportDeps {
  readonly rowCount: number;
  readonly visibleRange: { readonly from: number; readonly to: number };
  readonly rowHeight: number;
  readonly width: number;
  readonly fontsReady?: () => Promise<void>;
  readonly renderTile?: (
    tile: ImageTile,
    theme: ImageTheme,
  ) => Promise<Uint8Array>;
  readonly snapshotHtml?: (tile: ImageTile, theme: ImageTheme) => string;
  readonly fetch?: (
    url: string,
    init: { method: 'POST'; headers: Record<string, string>; body: string },
  ) => Promise<{ ok: boolean; arrayBuffer(): Promise<ArrayBuffer> }>;
}

export class ImageExportError extends Error {
  constructor(
    readonly code: 'scale' | 'service' | 'renderer' | 'scope',
    message: string,
  ) {
    super(message);
    this.name = 'ImageExportError';
  }
}

export const MAX_IMAGE_SCALE = 4;

/** Splits the scope into tiles so no tile exceeds the pixel limit. */
export function planImageTiles(
  options: ImageExportOptions,
  deps: ImageExportDeps,
): ImageTile[] {
  const scale = options.scale ?? 1;
  if (!(scale > 0) || scale > MAX_IMAGE_SCALE)
    throw new ImageExportError(
      'scale',
      `scale must be between 0 and ${MAX_IMAGE_SCALE}.`,
    );
  const scope = options.scope ?? 'all';
  const range =
    scope === 'all'
      ? { from: 0, to: deps.rowCount - 1 }
      : scope === 'visible'
        ? deps.visibleRange
        : scope;
  if (range.to < range.from || range.from < 0 || range.to >= deps.rowCount)
    throw new ImageExportError('scope', 'The row range is outside the grid.');
  const maxPixels = options.maxTilePixels ?? 16384;
  const rowsPerTile = Math.max(
    1,
    Math.floor(maxPixels / (deps.rowHeight * scale)),
  );
  const tiles: ImageTile[] = [];
  for (let from = range.from; from <= range.to; from += rowsPerTile) {
    const to = Math.min(range.to, from + rowsPerTile - 1);
    tiles.push({
      index: tiles.length,
      fromRow: from,
      toRow: to,
      width: Math.round(deps.width * scale),
      height: Math.round((to - from + 1) * deps.rowHeight * scale),
      scale,
    });
  }
  return tiles;
}

/** The service URL must be absolute http(s); anything else is refused before any request. */
export function checkServiceUrl(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new ImageExportError('service', 'serviceUrl is not a valid URL.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')
    throw new ImageExportError('service', 'serviceUrl must use http or https.');
  return parsed.toString();
}

export async function exportImage(
  options: ImageExportOptions,
  deps: ImageExportDeps,
): Promise<Uint8Array[]> {
  const tiles = planImageTiles(options, deps);
  const theme = options.theme ?? 'light';
  await deps.fontsReady?.();
  const out: Uint8Array[] = [];
  if (options.serviceUrl !== undefined) {
    const url = checkServiceUrl(options.serviceUrl);
    if (!deps.fetch || !deps.snapshotHtml)
      throw new ImageExportError(
        'service',
        'Service mode needs fetch and snapshotHtml.',
      );
    for (const tile of tiles) {
      const response = await deps.fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          html: deps.snapshotHtml(tile, theme),
          width: tile.width,
          height: tile.height,
          scale: tile.scale,
          format: 'png',
        }),
      });
      if (!response.ok)
        throw new ImageExportError(
          'service',
          'The image service answered with an error.',
        );
      out.push(new Uint8Array(await response.arrayBuffer()));
    }
    return out;
  }
  if (!deps.renderTile)
    throw new ImageExportError('renderer', 'No client renderer is available.');
  for (const tile of tiles) out.push(await deps.renderTile(tile, theme));
  return out;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
export const isPng = (bytes: Uint8Array) =>
  PNG_SIGNATURE.every((b, i) => bytes[i] === b);
