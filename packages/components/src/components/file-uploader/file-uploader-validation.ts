import { inspectPdf, sniffType } from './logic.js';
import type { WarFileUploaderReject } from './file-uploader-types.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';

/** Computes validity for WarFileUploader. */
export function validity(host: FileUploaderHost): ValidityState | undefined {
  return host.internals?.validity;
}

/** Executes checkValidity for WarFileUploader. */
export function checkValidity(host: FileUploaderHost): boolean {
  return isInternalsValid(host.internals) ?? host.problem === '';
}

/** Executes reportValidity for WarFileUploader. */
export function reportValidity(host: FileUploaderHost): boolean {
  return handleInternalsReport(host.internals) ?? true;
}

/** Computes value for WarFileUploader. */
export function value(host: FileUploaderHost): string[] {
  return host.items.flatMap((i) =>
    i.status === 'done' ? [i.result?.id ?? i.id] : [],
  );
}

/** Updates value on WarFileUploader. */
export function setValue(host: FileUploaderHost, next: readonly string[] | string): void {
  if (next.length === 0 && host.value.length > 0) host.items = [];
}

/** Executes limitFor for WarFileUploader. */
export function limitFor(host: FileUploaderHost, file: File): number {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  for (const [rule, max] of Object.entries(host.maxSizeByType)) {
    const r = rule.toLowerCase();
    if (
      r.startsWith('.')
        ? name.endsWith(r)
        : r.endsWith('/*')
          ? type.startsWith(r.slice(0, -1))
          : type === r
    )
      return max;
  }
  return host.maxSize;
}

type Failure = Omit<WarFileUploaderReject, 'file'>;
type Step = () => Promise<Failure | undefined>;

/** Builds a rejection for a file with a translated message. */
function createFailure(host: FileUploaderHost, file: File, reason: WarFileUploaderReject['reason'], key: string): Failure {
  return { reason, message: host.t(key, { name: file.name }) };
}

/** Asks the user to confirm files over the warning size. */
function getConfirmStep(host: FileUploaderHost, file: File): Step | undefined {
  const confirm = host.confirm;
  if (!(host.warnSize > 0 && file.size > host.warnSize && confirm)) return undefined;
  return async () =>
    (await confirm(host.t('fileWarn', { name: file.name }), file))
      ? undefined
      : createFailure(host, file, 'custom', 'fileInvalid');
}

/** Compares the real file type with the one its extension promises. */
function getSniffStep(host: FileUploaderHost, file: File): Step | undefined {
  if (!host.sniffType) return undefined;
  return async () => {
    const real = await sniffType(file);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const expected: Record<string, string> = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      gif: 'image/gif',
      pdf: 'application/pdf',
      zip: 'application/zip',
    };
    const want = expected[ext];
    return real !== undefined && want !== undefined && real !== want
      ? createFailure(host, file, 'mismatch', 'fileMismatch')
      : undefined;
  };
}

/** Checks image dimensions and aspect ratio. */
function getImageStep(host: FileUploaderHost, file: File): Step | undefined {
  const img = host.imageRules;
  if (!(Object.keys(img).length > 0 && file.type.startsWith('image/'))) return undefined;
  return async () => {
    const bmp = await createImageBitmap(file).catch(() => undefined);
    if (!bmp) return createFailure(host, file, 'image', 'fileInvalid');
    const { width: w, height: h } = bmp;
    bmp.close();
    const ratioOff =
      img.aspectRatio !== undefined && Math.abs(w / h - img.aspectRatio) > 0.01;
    return (img.minWidth !== undefined && w < img.minWidth) ||
      (img.maxWidth !== undefined && w > img.maxWidth) ||
      (img.minHeight !== undefined && h < img.minHeight) ||
      (img.maxHeight !== undefined && h > img.maxHeight) ||
      ratioOff
      ? createFailure(host, file, 'image', 'fileInvalid')
      : undefined;
  };
}

/** Checks the duration of audio and video files. */
function getMediaStep(host: FileUploaderHost, file: File): Step | undefined {
  const max = host.mediaRules.maxDuration;
  if (!(max !== undefined && /^(video|audio)\//.test(file.type))) return undefined;
  return async () => {
    const media = host.ownerDocument.createElement(file.type.startsWith('video') ? 'video' : 'audio');
    const url = URL.createObjectURL(file);
    const duration = await new Promise<number>((resolve) => {
      media.onloadedmetadata = () => {
        resolve(media.duration);
      };
      media.onerror = () => {
        resolve(0);
      };
      media.src = url;
    });
    URL.revokeObjectURL(url);
    return duration > max ? createFailure(host, file, 'media', 'fileInvalid') : undefined;
  };
}

/** Checks the page count and protection of PDF files. */
function getDocumentStep(host: FileUploaderHost, file: File): Step | undefined {
  const doc = host.documentRules;
  if (!((doc.maxPages !== undefined || doc.blockProtected) && file.type === 'application/pdf'))
    return undefined;
  return async () => {
    const info = await inspectPdf(file);
    return (doc.maxPages !== undefined && info.pages > doc.maxPages) ||
      (doc.blockProtected && info.protected)
      ? createFailure(host, file, 'document', 'fileInvalid')
      : undefined;
  };
}

/** Wraps the custom validator functions as steps. */
function getSteps(host: FileUploaderHost, file: File): Step[] {
  return host.validators.map((validator) => async () => {
    let message: string | undefined;
    try {
      message = await validator(file);
    } catch (error) {
      host.report('validator', error);
      return createFailure(host, file, 'custom', 'fileInvalid');
    }
    return message === undefined ? undefined : { reason: 'custom' as const, message };
  });
}

/** Executes asyncChecks for WarFileUploader. */
export function getAsyncChecks(host: FileUploaderHost, file: File,): Promise<Failure | undefined> | undefined {
  const scan = host.scanHook;
  const steps = [
    getConfirmStep(host, file),
    getSniffStep(host, file),
    getImageStep(host, file),
    getMediaStep(host, file),
    getDocumentStep(host, file),
    scan
      ? async () => ((await scan(file)) ? undefined : createFailure(host, file, 'custom', 'fileInvalid'))
      : undefined,
    ...getSteps(host, file),
  ].filter((step): step is Step => step !== undefined);
  if (steps.length === 0) return undefined;
  return (async () => {
    for (const step of steps) {
      const failure = await step().catch((error: unknown) => {
        host.report('check', error);
        return createFailure(host, file, 'custom', 'fileInvalid');
      });
      if (failure) return failure;
    }
    return undefined;
  })();
}

/** Computes missingGroups for WarFileUploader. */
export function missingGroups(host: FileUploaderHost): string[] {
  return host.groups
    .filter((g) => g.required && !host.items.some((i) => i.group === g.id))
    .map((g) => g.id);
}
export { getAsyncChecks as asyncChecks };
