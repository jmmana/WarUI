/** Preview, editor and capture dialogs of WarFileUploader. */
import { html, nothing } from 'lit';
import { isRecording, type WarFileUploaderCaptureKind } from './capture.js';
import type { WarFileUploaderImageOps } from './processing.js';

export type WarFileUploaderDialog =
  | { type: 'view'; id: string; zoom: boolean; text?: string }
  | { type: 'edit'; id: string; ops: Required<EditOps>; busy: boolean }
  | {
      type: 'capture';
      kind: WarFileUploaderCaptureKind;
      phase: 'asking' | 'live' | 'recording' | 'review' | 'denied';
      stream?: MediaStream;
      file?: File;
      url?: string;
    };

type EditOps = Pick<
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

export function editOps(o: Required<EditOps>): WarFileUploaderImageOps {
  const { left, top, right, bottom, ...rest } = o;
  return {
    ...rest,
    crop: {
      x: left / 100,
      y: top / 100,
      width: (100 - left - right) / 100,
      height: (100 - top - bottom) / 100,
    },
  };
}

type T = (key: string, params?: Record<string, string>) => string;

export function mediaKind(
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

export function viewBody(
  t: T,
  name: string,
  type: string,
  url: string,
  text: string | undefined,
  zoom: boolean,
  toggleZoom: () => void,
) {
  switch (mediaKind(type, name)) {
    case 'image':
      return html`<img
        src=${url}
        alt=${name}
        data-zoom=${zoom}
        @click=${toggleZoom}
      />`;
    case 'video':
      return html`<video src=${url} controls aria-label=${name}></video>`;
    case 'audio':
      return html`<audio src=${url} controls aria-label=${name}></audio>`;
    case 'pdf':
      return html`<iframe src=${url} title=${name}></iframe>`;
    case 'text':
      return html`<pre tabindex="0">${text ?? ''}</pre>`;
    default:
      return html`<p>${t('fileNoPreview', { name })}</p>`;
  }
}

const SLIDERS = [
  ['brightness', 'fileBrightness', 0, 200],
  ['contrast', 'fileContrast', 0, 200],
  ['saturation', 'fileSaturation', 0, 200],
  ['grayscale', 'fileGrayscale', 0, 100],
  ['left', 'fileCropLeft', 0, 45],
  ['top', 'fileCropTop', 0, 45],
  ['right', 'fileCropRight', 0, 45],
  ['bottom', 'fileCropBottom', 0, 45],
] as const;

export function editorBody(
  t: T,
  name: string,
  url: string,
  ops: Required<EditOps>,
  change: (patch: Partial<EditOps>) => void,
) {
  const filter = `brightness(${String(ops.brightness)}%) contrast(${String(ops.contrast)}%) saturate(${String(ops.saturation)}%) grayscale(${String(ops.grayscale)}%)`;
  const clip = `inset(${String(ops.top)}% ${String(ops.right)}% ${String(ops.bottom)}% ${String(ops.left)}%)`;
  return html`<div class="stage">
      <img
        src=${url}
        alt=${name}
        style="filter:${filter};clip-path:${clip};transform:rotate(${ops.rotate}deg)"
      />
    </div>
    <div class="tools">
      <button
        type="button"
        data-action="rotate-left"
        @click=${() => {
          change({ rotate: (ops.rotate + 270) % 360 });
        }}
      >
        ${t('fileRotateLeft')}
      </button>
      <button
        type="button"
        data-action="rotate-right"
        @click=${() => {
          change({ rotate: (ops.rotate + 90) % 360 });
        }}
      >
        ${t('fileRotateRight')}
      </button>
      ${SLIDERS.map(
        ([key, label, min, max]) =>
          html`<label
            >${t(label)}
            <input
              type="range"
              data-edit=${key}
              min=${min}
              max=${max}
              .value=${String(ops[key])}
              aria-valuetext="${ops[key]}%"
              @input=${(e: Event) => {
                change({
                  [key]: Number((e.target as HTMLInputElement).value),
                });
              }}
          /></label>`,
      )}
    </div>`;
}

export function captureBody(
  t: T,
  state: Extract<WarFileUploaderDialog, { type: 'capture' }>,
  act: (action: 'shot' | 'record' | 'stop' | 'retake' | 'use') => void,
) {
  const button = (
    action: 'shot' | 'record' | 'stop' | 'retake' | 'use',
    key: string,
  ) =>
    html`<button
      type="button"
      data-action=${action}
      @click=${() => {
        act(action);
      }}
    >
      ${t(key)}
    </button>`;
  const { phase, kind } = state;
  if (phase === 'asking') return html`<p>${t('filePermission')}</p>`;
  if (phase === 'denied') return html`<p part="error">${t('fileDenied')}</p>`;
  if (phase === 'review')
    return html`${viewBody(t, state.file?.name ?? '', state.file?.type ?? '', state.url ?? '', undefined, false, () => undefined)}
      <div class="tools">
        ${button('retake', 'fileRetake')} ${button('use', 'fileUse')}
      </div>`;
  return html`${
      kind === 'audio'
        ? nothing
        : html`<video
            data-live
            autoplay
            muted
            playsinline
            .muted=${true}
            aria-label=${t('fileLive')}
          ></video>`
    }
    <div class="tools">
      ${
        phase === 'recording'
          ? button('stop', 'fileStop')
          : isRecording(kind)
            ? button('record', 'fileRecord')
            : button('shot', 'fileShot')
      }
    </div>`;
}
