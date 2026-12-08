/** Sample files and a tiny logger shared by the WarFileUploader examples. */
import type { Control } from './examples.js';

export const sample = (
  name: string,
  size = 12,
  type = 'text/plain',
  body?: BlobPart,
): File =>
  new File([body ?? 'x'.repeat(size)], name, {
    type,
    lastModified: 1_700_000_000_000,
  });

export async function samplePng(
  name: string,
  width: number,
  height: number,
): Promise<File> {
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgb(80 120 200)';
    ctx.fillRect(0, 0, width, height);
  }
  const blob = await canvas.convertToBlob({ type: 'image/png' });
  return new File([blob], name, { type: 'image/png' });
}

export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const select = (
  name: string,
  label: string,
  values: readonly string[],
): Control => ({
  name,
  label,
  type: 'select',
  default: values[0] ?? '',
  options: values.map((value) => ({ value, label: value })),
});
export const checkbox = (name: string, label: string, def = true): Control => ({
  name,
  label,
  type: 'checkbox',
  default: def,
});
export const number = (
  name: string,
  label: string,
  def: number,
  min?: number,
  max?: number,
): Control => ({
  name,
  label,
  type: 'number',
  default: def,
  ...(min === undefined ? {} : { min }),
  ...(max === undefined ? {} : { max }),
});
