// PNG, download and SVG printing of the export; loaded on the first export.
/** Rasterises SVG text to a PNG at `scale`. */
export async function createPng(svgText: string, scale = 2): Promise<Blob> {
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

/** Downloads a blob under a file name. */
export function createDownload(blob: Blob, name: string): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href));
}

/** Prints only the given SVG, from a hidden frame. */
export function openSvgPrint(svgText: string, title: string): void {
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
