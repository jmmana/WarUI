/** Optional browser export utilities. */
import type { WarBarChartExport } from './bar-chart-types.js';
export { toCsv, toJsonText, toSvgText } from './bar-chart-serialize.js';

export function fileName(
  options: WarBarChartExport,
  label: string,
  extension: string,
  now = new Date(),
): string {
  const template = options.fileName ?? '{title}-{date}';
  const name = template
    .replace('{title}', label)
    .replace('{date}', now.toISOString().slice(0, 10))
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return `${name || 'chart'}.${extension}`;
}

/** Rasterises SVG text on a canvas; nothing leaves the browser. */
export async function toPng(svgText: string, scale = 2): Promise<Blob> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('No image'))),
      'image/png',
    ),
  );
}

export function download(blob: Blob, name: string): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href));
}

/** Prints only the given SVG, from a hidden frame. */
export function printSvg(svgText: string, title: string): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  document.body.append(frame);
  const page = frame.contentDocument!;
  page.title = title;
  const holder = page.createElement('div');
  holder.append(
    page.importNode(
      new DOMParser().parseFromString(svgText, 'image/svg+xml').documentElement,
      true,
    ),
  );
  (holder.firstElementChild as SVGElement).setAttribute(
    'style',
    'max-width:100%;height:auto',
  );
  page.body.append(holder);
  frame.contentWindow?.print();
  setTimeout(() => frame.remove(), 1000);
}
