/** Image adjustments on raw RGBA data, so that every browser and worker agrees. */
import type { EditAdjustments } from './state.js';

type Pixels = Uint8ClampedArray;

/** Brightness and contrast as a lookup table. */
function toneTable(brightness: number, contrast: number): Pixels {
  const c = contrast * 2.55;
  const factor = (259 * (c + 255)) / (255 * (259 - c));
  const table = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++)
    table[v] = factor * (v + brightness * 2.55 - 128) + 128;
  return table;
}

/** Brightness, contrast, saturation and greyscale, one pass over the pixels. */
export function adjustColors(data: Pixels, adjust: EditAdjustments): void {
  const { brightness, contrast, saturation, grayscale } = adjust;
  if (!brightness && !contrast && !saturation && !grayscale) return;
  const table = toneTable(brightness, contrast);
  const chroma = (1 + saturation / 100) * (1 - grayscale / 100);
  for (let i = 0; i < data.length; i += 4) {
    const r = table[data[i]!]!;
    const g = table[data[i + 1]!]!;
    const b = table[data[i + 2]!]!;
    const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    data[i] = light + (r - light) * chroma;
    data[i + 1] = light + (g - light) * chroma;
    data[i + 2] = light + (b - light) * chroma;
  }
}

/** A running average along one line of one channel; edges repeat. */
function blurLine(
  from: Pixels,
  to: Pixels,
  start: number,
  stride: number,
  length: number,
  radius: number,
): void {
  const at = (i: number) =>
    from[start + (i < 0 ? 0 : i >= length ? length - 1 : i) * stride]!;
  let sum = 0;
  for (let i = -radius; i <= radius; i++) sum += at(i);
  const size = radius * 2 + 1;
  for (let i = 0; i < length; i++) {
    to[start + i * stride] = sum / size;
    sum += at(i + radius + 1) - at(i - radius);
  }
}

/** One horizontal and one vertical box blur pass. */
function boxBlur(
  data: Pixels,
  spare: Pixels,
  width: number,
  height: number,
  radius: number,
): void {
  for (let y = 0; y < height; y++)
    for (let k = 0; k < 4; k++)
      blurLine(data, spare, y * width * 4 + k, 4, width, radius);
  for (let x = 0; x < width; x++)
    for (let k = 0; k < 4; k++)
      blurLine(spare, data, x * 4 + k, width * 4, height, radius);
}

/** Close to a Gaussian blur of `radius` pixels (three box passes). */
export function blurPixels(
  data: Pixels,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.round(radius);
  if (r < 1) return;
  const spare = new Uint8ClampedArray(data.length);
  for (let pass = 0; pass < 3; pass++) boxBlur(data, spare, width, height, r);
}

/** Unsharp mask: pushes each pixel away from its blurred neighbourhood. */
export function sharpenPixels(
  data: Pixels,
  width: number,
  height: number,
  amount: number,
): void {
  if (amount <= 0) return;
  const soft = data.slice();
  boxBlur(soft, new Uint8ClampedArray(data.length), width, height, 1);
  const strength = (amount / 100) * 1.5;
  for (let i = 0; i < data.length; i++)
    if (i % 4 !== 3) data[i] = data[i]! + (data[i]! - soft[i]!) * strength;
}

/** Every adjustment; `scale` is output pixels per thousandth of the long side. */
export function adjustPixels(
  data: Pixels,
  width: number,
  height: number,
  adjust: EditAdjustments,
  scale: number,
): void {
  adjustColors(data, adjust);
  blurPixels(data, width, height, adjust.blur * scale);
  sharpenPixels(data, width, height, adjust.sharpen);
}
