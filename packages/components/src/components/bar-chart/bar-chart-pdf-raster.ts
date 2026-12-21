/** Rasterising of SVG text for the `war-bar-chart` PDF writer. */
import type { PdfImage } from './bar-chart-pdf-writer.js';

/** Rasterises SVG text to raw RGB (deflated when the browser can). */
export async function computeRasterise(
  svgText: string,
  width: number,
  height: number,
  scale: number,
): Promise<PdfImage> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d')!;
  context.fillStyle = 'color(srgb 1 1 1)';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const rgba = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const rgb = new Uint8Array((rgba.length / 4) * 3);
  for (let i = 0, o = 0; i < rgba.length; i += 4, o += 3) {
    rgb[o] = rgba[i]!;
    rgb[o + 1] = rgba[i + 1]!;
    rgb[o + 2] = rgba[i + 2]!;
  }
  if (typeof CompressionStream === 'function') {
    const stream = new Blob([rgb])
      .stream()
      .pipeThrough(new CompressionStream('deflate'));
    return {
      width: canvas.width,
      height: canvas.height,
      data: new Uint8Array(await new Response(stream).arrayBuffer()),
      deflated: true,
    };
  }
  return {
    width: canvas.width,
    height: canvas.height,
    data: rgb,
    deflated: false,
  };
}
