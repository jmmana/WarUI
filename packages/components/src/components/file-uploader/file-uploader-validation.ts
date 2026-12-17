import { inspectPdf, sniffType } from './logic.js';
import type { WarFileUploaderReject } from './file-uploader-types.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploader } from './war-file-uploader.js';

/** Computes validity for WarFileUploader. */
export function validity(host: FileUploaderHost): ValidityState | undefined {
  return host.internals?.validity;
}

/** Executes checkValidity for WarFileUploader. */
export function checkValidity(host: FileUploaderHost): boolean {
  return host.internals?.checkValidity() ?? host.problem === '';
}

/** Executes reportValidity for WarFileUploader. */
export function reportValidity(host: FileUploaderHost): boolean {
  return host.internals?.reportValidity() ?? true;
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

/** Executes asyncChecks for WarFileUploader. */
export function asyncChecks(host: FileUploaderHost, file: File,): Promise<Omit<WarFileUploaderReject, 'file'> | undefined> | undefined {
  const fail = (
    reason: WarFileUploaderReject['reason'],
    key: string,
    params: Record<string, string> = {},
  ) => ({
    reason,
    message: host.t(key, { name: file.name, ...params }),
  });
  const steps: (() => Promise<
    Omit<WarFileUploaderReject, 'file'> | undefined
  >)[] = [];
  const confirm = host.confirm;
  if (host.warnSize > 0 && file.size > host.warnSize && confirm) {
    steps.push(async () =>
      (await confirm(host.t('fileWarn', { name: file.name }), file))
        ? undefined
        : fail('custom', 'fileInvalid'),
    );
  }
  if (host.sniffType)
    steps.push(async () => {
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
        ? fail('mismatch', 'fileMismatch')
        : undefined;
    });
  const img = host.imageRules;
  if (Object.keys(img).length > 0 && file.type.startsWith('image/'))
    steps.push(async () => {
      const bmp = await createImageBitmap(file).catch(() => undefined);
      if (!bmp) return fail('image', 'fileInvalid');
      const { width: w, height: h } = bmp;
      bmp.close();
      const ratioOff =
        img.aspectRatio !== undefined &&
        Math.abs(w / h - img.aspectRatio) > 0.01;
      return (img.minWidth !== undefined && w < img.minWidth) ||
        (img.maxWidth !== undefined && w > img.maxWidth) ||
        (img.minHeight !== undefined && h < img.minHeight) ||
        (img.maxHeight !== undefined && h > img.maxHeight) ||
        ratioOff
        ? fail('image', 'fileInvalid')
        : undefined;
    });
  const max = host.mediaRules.maxDuration;
  if (max !== undefined && /^(video|audio)\//.test(file.type))
    steps.push(async () => {
      const media = host.ownerDocument.createElement(
        file.type.startsWith('video') ? 'video' : 'audio',
      );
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
      return duration > max ? fail('media', 'fileInvalid') : undefined;
    });
  const doc = host.documentRules;
  if (
    (doc.maxPages !== undefined || doc.blockProtected) &&
    file.type === 'application/pdf'
  )
    steps.push(async () => {
      const info = await inspectPdf(file);
      return (doc.maxPages !== undefined && info.pages > doc.maxPages) ||
        (doc.blockProtected && info.protected)
        ? fail('document', 'fileInvalid')
        : undefined;
    });
  const scan = host.scanHook;
  if (scan)
    steps.push(async () =>
      (await scan(file)) ? undefined : fail('custom', 'fileInvalid'),
    );
  for (const validator of host.validators)
    steps.push(async () => {
      let message: string | undefined;
      try {
        message = await validator(file);
      } catch (error) {
        host.report('validator', error);
        return fail('custom', 'fileInvalid');
      }
      return message === undefined
        ? undefined
        : { reason: 'custom' as const, message };
    });
  if (steps.length === 0) return undefined;
  return (async () => {
    for (const step of steps) {
      const failure = await step().catch((error: unknown) => {
        host.report('check', error);
        return fail('custom', 'fileInvalid');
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
