/** Queue helpers of WarFileUploader: totals, ordering, groups, persistence. */
import type { WarFileUploaderItem } from './war-file-uploader.js';

export interface QueueSummary {
  total: number;
  done: number;
  failed: number;
  uploading: number;
  /** 0 to 100 over all rows, weighted by size. */
  progress: number;
}

export function summarize(items: readonly WarFileUploaderItem[]): QueueSummary {
  let bytes = 0;
  let sent = 0;
  const out: QueueSummary = {
    total: items.length,
    done: 0,
    failed: 0,
    uploading: 0,
    progress: 0,
  };
  for (const item of items) {
    const size = Math.max(1, item.size ?? 1);
    bytes += size;
    sent += item.status === 'done' ? size : (size * (item.progress ?? 0)) / 100;
    if (item.status === 'done') out.done += 1;
    else if (item.status === 'error') out.failed += 1;
    else if (item.status === 'uploading') out.uploading += 1;
  }
  out.progress = bytes === 0 ? 0 : Math.round((sent / bytes) * 100);
  return out;
}

export type SortKey = '' | 'name' | 'size' | 'status';
const ORDER = ['error', 'uploading', 'verifying', 'paused', 'checking', 'pending', 'done'];

export function sortItems(
  items: readonly WarFileUploaderItem[],
  key: SortKey,
): WarFileUploaderItem[] {
  const copy = [...items];
  if (key === 'name') copy.sort((a, b) => a.name.localeCompare(b.name));
  else if (key === 'size') copy.sort((a, b) => (a.size ?? 0) - (b.size ?? 0));
  else if (key === 'status')
    copy.sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
  return copy;
}

export function moveItem<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  const copy = [...items];
  if (from < 0 || from >= copy.length) return copy;
  const [moved] = copy.splice(from, 1);
  copy.splice(Math.max(0, Math.min(copy.length, to)), 0, moved as T);
  return copy;
}

export interface PersistedItem {
  id: string;
  name: string;
  size?: number;
  status: WarFileUploaderItem['status'];
  progress?: number;
  error?: string;
  group?: string;
  meta?: Record<string, string>;
}

export function serialize(items: readonly WarFileUploaderItem[]): string {
  return JSON.stringify(
    items.map(
      ({
        id,
        name,
        size,
        status,
        progress,
        error,
        group,
        meta,
      }): PersistedItem => ({
        id,
        name,
        status,
        ...(size === undefined ? {} : { size }),
        ...(progress === undefined ? {} : { progress }),
        ...(error === undefined ? {} : { error }),
        ...(group === undefined ? {} : { group }),
        ...(meta === undefined ? {} : { meta }),
      }),
    ),
  );
}

/** Files cannot be stored: rows that were not finished come back as errors. */
export function restore(
  json: string | null,
  lost: string,
): WarFileUploaderItem[] {
  if (!json) return [];
  try {
    return (JSON.parse(json) as PersistedItem[]).map((p) =>
      p.status === 'done' || p.status === 'error'
        ? { ...p }
        : { ...p, status: 'error' as const, error: lost },
    );
  } catch {
    return [];
  }
}
