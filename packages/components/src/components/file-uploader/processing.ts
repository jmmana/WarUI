/** Client-side processing of WarFileUploader: images, metadata, compression. */

export interface WarFileUploaderCrop {
  /** Fractions of the source, from 0 to 1. */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WarFileUploaderImageOps {
  maxWidth?: number;
  maxHeight?: number;
  /** Clockwise degrees: 0, 90, 180 or 270. */
  rotate?: number;
  crop?: WarFileUploaderCrop;
  /** Percentages; 100 leaves the picture as it is. */
  brightness?: number;
  contrast?: number;
  saturation?: number;
  grayscale?: number;
  /** Target MIME type, e.g. `image/webp`. */
  type?: string;
  /** 0 to 1, for lossy types. */
  quality?: number;
}

export interface WarFileUploaderProcessing extends WarFileUploaderImageOps {
  /** Removes EXIF, GPS and text blocks of JPEG and PNG without re-encoding. */
  stripMetadata?: boolean;
  /** Gzips files that are not images, audio, video or archives. */
  gzip?: boolean;
  /** Draws images in a web worker when the browser can. */
  worker?: boolean;
}

export type WarFileUploaderImageRenderer = (
  blob: Blob,
  ops: WarFileUploaderImageOps,
) => Promise<Blob>;

/** Self-contained on purpose: its source also runs inside the worker. */
export async function renderImage(
  blob: Blob,
  ops: WarFileUploaderImageOps,
): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  const c = ops.crop || { x: 0, y: 0, width: 1, height: 1 };
  const sx = Math.round(bitmap.width * c.x);
  const sy = Math.round(bitmap.height * c.y);
  const sw = Math.max(1, Math.round(bitmap.width * c.width));
  const sh = Math.max(1, Math.round(bitmap.height * c.height));
  const turn = (((ops.rotate || 0) % 360) + 360) % 360;
  const side = turn === 90 || turn === 270;
  const rw = side ? sh : sw;
  const rh = side ? sw : sh;
  const scale = Math.min(
    1,
    (ops.maxWidth || rw) / rw,
    (ops.maxHeight || rh) / rh,
  );
  const w = Math.max(1, Math.round(rw * scale));
  const h = Math.max(1, Math.round(rh * scale));
  const canvas =
    typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(w, h)
      : Object.assign(document.createElement('canvas'), {
          width: w,
          height: h,
        });
  const g = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;
  g.filter =
    'brightness(' +
    (ops.brightness ?? 100) +
    '%) contrast(' +
    (ops.contrast ?? 100) +
    '%) saturate(' +
    (ops.saturation ?? 100) +
    '%) grayscale(' +
    (ops.grayscale ?? 0) +
    '%)';
  g.translate(w / 2, h / 2);
  g.rotate((turn * Math.PI) / 180);
  const dw = side ? h : w;
  const dh = side ? w : h;
  g.drawImage(bitmap, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
  bitmap.close();
  const type = ops.type || blob.type || 'image/png';
  if ('convertToBlob' in canvas)
    return canvas.convertToBlob({ type, quality: ops.quality });
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (out) => (out ? resolve(out) : reject(new Error('encode failed'))),
      type,
      ops.quality,
    );
  });
}

/** Runs `renderImage` in a worker; falls back to the page. */
export const workerRenderer: WarFileUploaderImageRenderer = async (
  blob,
  ops,
) => {
  if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function')
    return renderImage(blob, ops);
  const code = `const render=${renderImage.toString()};onmessage=async(e)=>{try{postMessage({blob:await render(e.data.blob,e.data.ops)})}catch(error){postMessage({error:String(error)})}}`;
  const url = URL.createObjectURL(
    new Blob([code], { type: 'text/javascript' }),
  );
  let worker: Worker | undefined;
  try {
    worker = new Worker(url);
    const own = worker;
    return await new Promise<Blob>((resolve, reject) => {
      own.onmessage = (e: MessageEvent<{ blob?: Blob; error?: string }>) => {
        if (e.data.blob) resolve(e.data.blob);
        else reject(new Error(e.data.error));
      };
      own.onerror = () => {
        reject(new Error('worker failed'));
      };
      own.postMessage({ blob, ops });
    });
  } catch {
    // A content security policy may forbid blob workers.
    return renderImage(blob, ops);
  } finally {
    worker?.terminate();
    URL.revokeObjectURL(url);
  }
};

export interface WarFileUploaderMetadata {
  make?: string;
  model?: string;
  date?: string;
  orientation?: number;
  gps: boolean;
  /** Names of the metadata blocks found. */
  blocks: string[];
}

interface Block {
  name: string;
  start: number;
  end: number;
}

const ascii = (b: Uint8Array, at: number, n: number): string =>
  String.fromCharCode(...b.subarray(at, at + n));

/** Metadata blocks of a JPEG or PNG; image data is never listed. */
function blocksOf(b: Uint8Array): Block[] {
  const out: Block[] = [];
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b[0] === 0xff && b[1] === 0xd8) {
    let at = 2;
    while (at + 4 <= b.length && b[at] === 0xff) {
      const marker = b[at + 1] as number;
      if (marker === 0xda) break;
      const end = at + 2 + view.getUint16(at + 2);
      const name =
        marker === 0xe1
          ? ascii(b, at + 4, 4) === 'Exif'
            ? 'EXIF'
            : 'XMP'
          : marker === 0xed
            ? 'IPTC'
            : marker === 0xfe
              ? 'COMMENT'
              : '';
      if (name) out.push({ name, start: at, end });
      at = end;
    }
  } else if (ascii(b, 1, 3) === 'PNG') {
    let at = 8;
    while (at + 12 <= b.length) {
      const end = at + 12 + view.getUint32(at);
      const name = ascii(b, at + 4, 4);
      if (['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME'].includes(name))
        out.push({ name, start: at, end });
      at = end;
    }
  }
  return out;
}

function readExif(b: Uint8Array, out: WarFileUploaderMetadata): void {
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const little = ascii(b, 0, 2) === 'II';
  const u16 = (at: number) => view.getUint16(at, little);
  const u32 = (at: number) => view.getUint32(at, little);
  const ifd = u32(4);
  const count = u16(ifd);
  for (let i = 0; i < count; i += 1) {
    const at = ifd + 2 + i * 12;
    const tag = u16(at);
    const text = () => {
      const n = u32(at + 4);
      return ascii(b, n > 4 ? u32(at + 8) : at + 8, n).replace(/\0+$/, '');
    };
    if (tag === 0x010f) out.make = text();
    else if (tag === 0x0110) out.model = text();
    else if (tag === 0x0132) out.date = text();
    else if (tag === 0x0112) out.orientation = u16(at + 8);
    else if (tag === 0x8825) out.gps = true;
  }
}

export async function readMetadata(
  file: Blob,
): Promise<WarFileUploaderMetadata> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const blocks = blocksOf(bytes);
  const out: WarFileUploaderMetadata = {
    gps: false,
    blocks: blocks.map((x) => x.name),
  };
  const exif = blocks.find((x) => x.name === 'EXIF');
  if (exif)
    try {
      readExif(bytes.subarray(exif.start + 10, exif.end), out);
    } catch {
      /* damaged EXIF: keep the block list */
    }
  return out;
}

export async function stripMetadata(file: File): Promise<File> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const blocks = blocksOf(bytes);
  if (blocks.length === 0) return file;
  const parts: BlobPart[] = [];
  let at = 0;
  for (const block of blocks) {
    parts.push(bytes.slice(at, block.start));
    at = block.end;
  }
  parts.push(bytes.slice(at));
  return new File(parts, file.name, {
    type: file.type,
    lastModified: file.lastModified,
  });
}

export async function gzipFile(file: File): Promise<File> {
  if (
    typeof CompressionStream !== 'function' ||
    /^(image|audio|video)\/|zip|gzip/.test(file.type)
  )
    return file;
  const stream = file.stream().pipeThrough(new CompressionStream('gzip'));
  const blob = await new Response(stream).blob();
  return blob.size < file.size
    ? new File([blob], `${file.name}.gz`, { type: 'application/gzip' })
    : file;
}

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

const DRAWING: (keyof WarFileUploaderImageOps)[] = [
  'maxWidth',
  'maxHeight',
  'rotate',
  'crop',
  'brightness',
  'contrast',
  'saturation',
  'grayscale',
  'type',
  'quality',
];

/** Applies the whole recipe to one file; returns it untouched when idle. */
export async function processFile(
  file: File,
  options: WarFileUploaderProcessing,
  renderer?: WarFileUploaderImageRenderer,
): Promise<File> {
  let out = file;
  if (
    /^image\/(?!svg|gif)/.test(file.type) &&
    DRAWING.some((key) => options[key] !== undefined)
  ) {
    const draw = renderer ?? (options.worker ? workerRenderer : renderImage);
    const blob = await draw(file, options);
    const ext = EXTENSIONS[blob.type];
    const name =
      ext && blob.type !== file.type
        ? `${file.name.replace(/\.[^.]*$/, '')}.${ext}`
        : file.name;
    out = new File([blob], name, { type: blob.type || file.type });
  }
  if (options.stripMetadata) out = await stripMetadata(out);
  if (options.gzip) out = await gzipFile(out);
  return out;
}
