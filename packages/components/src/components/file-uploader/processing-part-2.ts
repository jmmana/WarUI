
import { type Block, ascii, type WarFileUploaderMetadata, type WarFileUploaderImageOps, type WarFileUploaderProcessing, type WarFileUploaderImageRenderer, workerRenderer, renderImage } from './processing-part-1.js';


/** Metadata blocks of a JPEG or PNG; image data is never listed. */
export function blocksOf(b: Uint8Array): Block[] {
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


export function readExif(b: Uint8Array, out: WarFileUploaderMetadata): void {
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


export const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};


export const DRAWING: (keyof WarFileUploaderImageOps)[] = [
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
