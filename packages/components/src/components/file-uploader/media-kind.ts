/** What the uploader needs to know about media outside its dialogs. */
import type { WarFileUploaderImageOps } from './processing.js';

export type EditOps = Pick<
  WarFileUploaderImageOps,
  'rotate' | 'brightness' | 'contrast' | 'saturation' | 'grayscale'
> & { left?: number; top?: number; right?: number; bottom?: number };

export const EDIT_DEFAULTS: Required<EditOps> = {
  rotate: 0,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  grayscale: 0,
  left: 0,
  top: 0,
  right: 0,
  bottom: 0,
};

/** Returns the preview kind of a file from its MIME type and name. */
export function getMediaKind(
  type: string,
  name: string,
): 'image' | 'video' | 'audio' | 'pdf' | 'text' | 'other' {
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  if (type === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (type.startsWith('text/') || /\.(txt|md|csv|json|log)$/i.test(name))
    return 'text';
  return 'other';
}
