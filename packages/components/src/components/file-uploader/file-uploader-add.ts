import { shared } from './file-uploader-shared.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import { type WarFileUploaderReject, type WarFileUploaderItem } from './file-uploader-types.js';
import { fingerprint, matchesPattern, renameFile, sanitizeName, formatSize, accepts, uniqueName } from './logic.js';
import { isDangerousName } from './server.js';

type Rejection = [reason: WarFileUploaderReject['reason'], key: string, params?: Record<string, string>];

interface AddState {
  base: readonly WarFileUploaderItem[];
  added: File[];
  total: number;
}

/** Returns the first rule the file breaks, or undefined when it can be added. */
function getRejection(host: FileUploaderHost, file: File, group: string | undefined, state: AddState): Rejection | undefined {
  const limit = host.limitFor(file);
  const accept = host.groups.find((g) => g.id === group)?.accept ?? host.accept;
  if (host.security === 'strict' && isDangerousName(file.name)) return ['name', 'fileBadName'];
  if (host.quota > 0 && host.usedBytes + state.total + file.size > host.quota)
    return ['total', 'fileTotalBig', { max: formatSize(host.quota) }];
  if (!accepts(file, accept)) return ['type', 'fileBadType'];
  if (!host.multiple && state.added.length > 0) return ['count', 'fileOnlyOne'];
  if (host.maxFiles > 0 && state.base.length + state.added.length >= host.maxFiles)
    return ['count', 'fileTooMany', { max: String(host.maxFiles) }];
  if (!host.allowEmpty && file.size === 0) return ['empty', 'fileEmpty'];
  if (host.minSize > 0 && file.size < host.minSize)
    return ['size', 'fileTooSmall', { min: formatSize(host.minSize) }];
  if (limit > 0 && file.size > limit) return ['size', 'fileTooBig', { max: formatSize(limit) }];
  if (host.maxTotalSize > 0 && state.total + file.size > host.maxTotalSize)
    return ['total', 'fileTotalBig', { max: formatSize(host.maxTotalSize) }];
  if (host.namePattern && !new RegExp(host.namePattern).test(file.name))
    return ['name', 'fileBadName'];
  return undefined;
}

/** Splits the picked files into the ones to add and the ones rejected, applying the duplicate policy. */
function getFilesToAdd(host: FileUploaderHost, files: readonly File[], group: string | undefined, base: readonly WarFileUploaderItem[]) {
  const rejected: WarFileUploaderReject[] = [];
  const state: AddState = { base, added: [], total: base.reduce((sum, i) => sum + (i.size ?? 0), 0) };
  const taken = new Set(base.map((i) => i.name));
  const seen = new Set(base.flatMap((i) => (i.file ? [fingerprint(i.file)] : [])));
  const reject = (file: File, [reason, key, params = {}]: Rejection): void => {
    rejected.push({ file, reason, message: host.t(key, { name: file.name, ...params }) });
  };
  for (const original of files) {
    if (host.directory && matchesPattern(original.name, host.ignorePatterns)) continue;
    let file = host.sanitizeNames ? renameFile(original, sanitizeName(original.name)) : original;
    const rejection = getRejection(host, file, group, state);
    if (rejection) {
      reject(file, rejection);
      continue;
    }
    if (host.duplicates !== 'allow' && seen.has(fingerprint(file))) {
      if (host.duplicates === 'skip') {
        reject(file, ['duplicate', 'fileDuplicate']);
        continue;
      }
      if (host.duplicates === 'rename') file = renameFile(file, uniqueName(file.name, taken));
    }
    seen.add(fingerprint(file));
    taken.add(file.name);
    state.total += file.size;
    state.added.push(file);
  }
  return { added: state.added, rejected };
}

/** Runs the optional processing step (resize, compress) on a file once its row exists. */
async function applyProcessing(host: FileUploaderHost, file: File, options: NonNullable<FileUploaderHost['processing']>): Promise<void> {
  // Rows exist by now: the check is awaited after they are added.
  await Promise.resolve();
  try {
    const { processFile } = await import('./processing.js');
    const out = await processFile(file, options, host.imageRenderer);
    const row = host.items.find((i) => i.file === file);
    if (row && out !== file) {
      host.updateItem(row.id, { file: out, name: out.name, size: out.size });
      host.emit('file-processed', { id: row.id, before: file.size, after: out.size });
    }
  } catch (error) {
    // The original file is still good to send.
    host.report('processing', error);
  }
}

/** Builds the async check of a file: custom checks first, then optional processing. */
function createCheck(host: FileUploaderHost, file: File) {
  const check = host.asyncChecks(file);
  const options = host.processing;
  if (!options || !host.readable(file)) return check;
  return (async () => {
    const failure = await check;
    if (failure) return failure;
    await applyProcessing(host, file, options);
    return undefined;
  })();
}

/** Creates the queue rows for the added files. */
function createItems(host: FileUploaderHost, added: File[], checks: unknown[], group: string | undefined): WarFileUploaderItem[] {
  return added.map((file, i) => {
    const item: WarFileUploaderItem = {
      id: host.generateId?.() ?? `${host.uid}-${++shared.nextId}`,
      name: file.name,
      size: file.size,
      file,
      status: checks[i] ? 'checking' : 'pending',
    };
    if (group) item.group = group;
    const path = (file as File & { webkitRelativePath?: string }).webkitRelativePath;
    if (path) item.path = path;
    return item;
  });
}

/** Applies the result of a row's async check: drops and rejects it on failure, otherwise queues it. */
function applyCheckResult(host: FileUploaderHost, item: WarFileUploaderItem, file: File, check: Promise<Omit<WarFileUploaderReject, 'file'> | undefined>): void {
  void check.then((failure) => {
    // The row may have been removed while it was being checked.
    if (!host.items.find((x) => x.id === item.id)) return;
    if (!failure) {
      host.updateItem(item.id, { status: 'pending' });
      host.pump();
      return;
    }
    host.items = host.items.filter((x) => x.id !== item.id);
    const entry = { file, ...failure };
    host.rejected = [...host.rejected, entry];
    host.emit('files-reject', { rejected: [entry] });
  });
}

/** Validates and adds files, as the picker and the drop zone do. */
export function handleFilesAdd(host: FileUploaderHost, files: readonly File[], group?: string): void {
  if (host.disabled || files.length === 0) return;
  if (!host.emit('beforeadd', { files }, { cancelable: true })) return;
  const base = host.multiple ? host.items : [];
  const { added, rejected } = getFilesToAdd(host, files, group, base);
  host.rejected = rejected;
  if (rejected.length > 0) host.emit('files-reject', { rejected });
  if (added.length === 0) return;
  const checks = added.map((file) => createCheck(host, file));
  const items = createItems(host, added, checks, group);
  host.items = host.multiple ? [...host.items, ...items] : items;
  host.emit('files-add', { files: added, items });
  items.forEach((item, i) => {
    const check = checks[i];
    if (check) applyCheckResult(host, item, added[i]!, check);
  });
  host.pump();
}
