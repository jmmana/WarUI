import '../war-signature-pad.js';
import type { WarSignaturePad } from '../war-signature-pad.js';

/** Mounts a signature pad with the given properties and waits for its first render. */
export async function mountSignaturePad(
  props: Partial<WarSignaturePad> = {},
): Promise<WarSignaturePad> {
  const pad = document.createElement('war-signature-pad');
  Object.assign(pad, props);
  document.body.append(pad);
  await pad.updateComplete;
  return pad;
}

export const sampleStroke: [number, number][] = [
  [10, 10],
  [60, 40],
  [120, 20],
  [180, 70],
  [220, 30],
];
