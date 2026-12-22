import type {
  AnnotationType,
  EditAdjustments,
  EditAnnotation,
  EditRect,
  EditSize,
  ImageEditState,
} from '@warlockcode/warui-core/image-editor/state';

/** A `File`, a `Blob` or the address of an image. */
export type WarImageEditorSource = string | Blob;
export type WarImageEditorTool = 'crop' | 'adjust' | 'annotate' | 'export';
export type WarImageEditorAnnotationType = AnnotationType;
export type WarImageEditorAdjustments = EditAdjustments;
export type WarImageEditorAnnotation = EditAnnotation;
export type WarImageEditorRect = EditRect;
export type WarImageEditorSize = EditSize;
/** Plain JSON: save it, and give it back to restore the edits. */
export type WarImageEditorState = ImageEditState;
export type WarImageEditorErrorCode =
  'load' | 'tainted' | 'decode' | 'file-size' | 'pixels' | 'export';

export interface WarImageEditorExportOptions {
  /** `image/png` unless said otherwise. */
  type?: 'image/png' | 'image/jpeg' | 'image/webp';
  /** 0 to 1, for JPEG and WebP. */
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  /** Largest file in bytes: quality, then size, go down until it fits. */
  maxBytes?: number;
  /** Colour behind transparent pixels in JPEG (`#rrggbb`). */
  background?: string;
}

export interface WarImageEditorExportDetail {
  blob: Blob;
  width: number;
  height: number;
  /** Milliseconds the export took. */
  duration: number;
  /** Whether a worker did the work, off the main thread. */
  worker: boolean;
}

export interface WarImageEditorChangeDetail {
  state: ImageEditState;
  canUndo: boolean;
  canRedo: boolean;
}

export interface WarImageEditorLoadDetail {
  width: number;
  height: number;
}

export interface WarImageEditorErrorDetail {
  code: WarImageEditorErrorCode;
  message: string;
}
