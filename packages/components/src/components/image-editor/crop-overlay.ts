/** The crop rectangle on the picture: drag it, or move it with the arrows. */
import { html, type TemplateResult } from 'lit';
import {
  frameSize,
  moveRect,
  parseRatio,
  resizeRect,
  type CropHandle,
} from '@warlockcode/warui-core/image-editor/geometry';
import type { EditRect } from '@warlockcode/warui-core/image-editor/state';
import type { EditorController } from './editor-controller.js';

/** Where each handle sits, as fractions of the rectangle. */
const HANDLES: Record<CropHandle, [number, number]> = {
  nw: [0, 0],
  n: [0.5, 0],
  ne: [1, 0],
  e: [1, 0.5],
  se: [1, 1],
  s: [0.5, 1],
  sw: [0, 1],
  w: [0, 0.5],
};

/** The size of the frame being cropped. */
export function getCropFrame(editor: EditorController) {
  return frameSize(editor.image!, editor.current.rotate);
}

/** The rectangle after moving it, or after dragging one of its handles. */
function computeCrop(
  editor: EditorController,
  from: EditRect,
  handle: CropHandle | null,
  dx: number,
  dy: number,
): EditRect {
  const frame = getCropFrame(editor);
  if (!handle) return moveRect(from, dx, dy, frame);
  const ratio = parseRatio(editor.host.aspect, frame);
  return resizeRect(from, handle, dx, dy, frame, ratio);
}

/** Drags the crop box or one of its handles. */
export function handleCropPointer(
  editor: EditorController,
  event: PointerEvent,
): boolean {
  const target = event.composedPath()[0] as HTMLElement;
  const box = target.closest?.('.crop-box') as HTMLElement | null;
  if (!box) return false;
  const handle = (target.dataset.handle ?? null) as CropHandle | null;
  const from = editor.region;
  (handle ? target : box).focus({ preventScroll: true });
  editor.stage.drag(
    event,
    (dx, dy) => {
      const crop = computeCrop(editor, from, handle, dx, dy);
      editor.preview({ ...editor.state, crop });
    },
    (cancelled) => {
      const draft = editor.draft;
      editor.draft = null;
      if (draft && !cancelled) editor.commit(draft, 'Crop');
      else editor.host.requestUpdate();
    },
  );
  return true;
}

/** Arrows move the box or a handle; with Alt they resize the box. */
function handleCropKeys(editor: EditorController, event: KeyboardEvent): void {
  const directions: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  const direction = directions[event.key];
  if (!direction || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  event.stopPropagation();
  const frame = getCropFrame(editor);
  const long = Math.max(frame.width, frame.height);
  const step = Math.max(1, Math.round(long / (event.shiftKey ? 50 : 500)));
  const own = (event.target as HTMLElement).dataset.handle as
    CropHandle | undefined;
  const handle = own ?? (event.altKey ? 'se' : null);
  const [dx, dy] = direction;
  const crop = computeCrop(editor, editor.region, handle, dx * step, dy * step);
  editor.commit({ ...editor.state, crop }, 'Crop', `crop-${handle}`);
  emitCropText(editor, crop);
}

/** Announces the crop rectangle. */
export function emitCropText(editor: EditorController, r: EditRect): void {
  editor.announce('imageEditorCropArea', { ...r });
}

/** Renders the crop box and its handles. */
export function renderCropOverlay(editor: EditorController): TemplateResult {
  const region = editor.region;
  const frame = getCropFrame(editor);
  const style = `left:${(region.x / frame.width) * 100}%;top:${
    (region.y / frame.height) * 100
  }%;width:${(region.width / frame.width) * 100}%;height:${
    (region.height / frame.height) * 100
  }%`;
  return html`<div class="clip"><div class="shade" style=${style}></div></div>
    <div
      class="crop-box"
      part="crop-box"
      role="group"
      tabindex="0"
      style=${style}
      aria-label=${editor.text('imageEditorCropArea', { ...region })}
      @keydown=${(event: KeyboardEvent) => handleCropKeys(editor, event)}
    >
      ${Object.entries(HANDLES).map(
        ([name, [x, y]]) =>
          html`<button
            type="button"
            part="handle"
            data-handle=${name}
            style="left:${x * 100}%;top:${y * 100}%"
            aria-label=${editor.text('imageEditorHandle', {
              side: editor.text(`imageEditorSide${name.toUpperCase()}`),
            })}
          ></button>`,
      )}
    </div>`;
}
