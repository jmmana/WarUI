/* Image snapshot and download of the gauge. */

type Options = { type?: string; scale?: number };
type Source = HTMLElement & { toSVGString(): string; toDataURL(options?: Options): Promise<string> };

/** The dial as a data URL, rasterised unless SVG is asked. */
export async function getImageUrl(gauge: Source, options: Options): Promise<string> {
  const markup = gauge.toSVGString();
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  if (options.type === 'image/svg+xml') return url;
  const image = new gauge.ownerDocument.defaultView!.Image();
  image.src = url;
  await image.decode();
  const canvas = gauge.ownerDocument.createElement('canvas');
  const scale = options.scale ?? 2;
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  const context = canvas.getContext('2d');
  // Without a 2D context (headless DOM) the SVG is the only snapshot.
  if (!context) return url;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(options.type ?? 'image/png');
}

/** Saves the snapshot under a file name. */
export async function handleImageDownload(gauge: Source, filename: string, options: Options): Promise<void> {
  const link = gauge.ownerDocument.createElement('a');
  link.href = await gauge.toDataURL({
    type: filename.endsWith('.svg') ? 'image/svg+xml' : 'image/png',
    ...options,
  });
  link.download = filename;
  link.click();
}
