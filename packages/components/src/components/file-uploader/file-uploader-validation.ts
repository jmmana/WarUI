import { loadFeature } from '../../base/features.js';
import type * as Checks from './features/checks.js';
import type { WarElement } from '../../base/war-element.js';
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

/** True when an option asks for a check of the added files. */
function hasFileChecks(host: FileUploaderHost): boolean {
  return (
    host.warnSize > 0 ||
    host.sniffType ||
    !!host.scanHook ||
    host.validators.length > 0 ||
    [host.imageRules, host.mediaRules, host.documentRules].some((rules) => Object.keys(rules).length > 0)
  );
}

/** The check of one added file, or undefined when nothing asks for one. A file whose checks cannot load is rejected. */
export function getAsyncChecks(host: FileUploaderHost, file: File): Promise<Failure | undefined> | undefined {
  const loaded = host.feature<typeof Checks>('checks');
  if (loaded) return loaded.getFileChecks(host, file);
  if (!hasFileChecks(host)) return undefined;
  return loadFeature<typeof Checks>(host as unknown as WarElement, 'checks').then((checks) =>
    checks
      ? checks.getFileChecks(host, file)
      : { reason: 'custom' as const, message: host.t('fileInvalid', { name: file.name }) },
  );
}

/** Computes missingGroups for WarFileUploader. */
export function missingGroups(host: FileUploaderHost): string[] {
  return host.groups
    .filter((g) => g.required && !host.items.some((i) => i.group === g.id))
    .map((g) => g.id);
}
export { getAsyncChecks as asyncChecks };
