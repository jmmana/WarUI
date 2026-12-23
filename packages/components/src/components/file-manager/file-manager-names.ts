/** Names that already exist in the folder that receives files. */
import { uniqueName } from '../file-uploader/logic.js';
import type * as Dialogs from './features/dialogs.js';
import { isFolder } from './file-manager-source.js';
import type { FileManagerState } from './file-manager-state.js';
import type { WarFileItem } from './file-manager-types.js';

export interface NameEntry<T> {
  value: T;
  name: string;
  /** The item being moved or copied. */
  id?: string;
  isFolder?: boolean;
  /** False when this item cannot take the place of the one there. */
  canReplace: (existing: WarFileItem) => boolean;
}

export interface NameResult<T> {
  value: T;
  /** The name it is stored under. */
  name: string;
  /** The item it takes the place of. */
  replace?: WarFileItem;
}

export interface ConflictAnswer {
  choice: 'replace' | 'keep' | 'skip';
  /** Do the same with the names still to come. */
  all: boolean;
}

/** The content of a folder, read from the provider if it is not known. */
async function getFolderItems(
  host: FileManagerState,
  folderId: string,
): Promise<readonly WarFileItem[] | undefined> {
  const known = host.source.folder(folderId);
  if (known.status === 'ready') return known.items;
  const items = await host.source.load(folderId);
  if (host.source.folder(folderId).status === 'ready') return items;
  host.notice = { key: 'fileManager.actionError' };
  return undefined;
}

/** `a (1).txt`; a folder keeps its dots: `v1.2 (1)`. */
function getFreeName(
  name: string,
  isFolderName: boolean,
  taken: ReadonlySet<string>,
): string {
  const lookup = {
    has: (other: string) => taken.has(other.toLocaleLowerCase()),
  } as ReadonlySet<string>;
  if (!isFolderName) return uniqueName(name, lookup);
  let at = 1;
  while (lookup.has(`${name} (${at})`)) at++;
  return `${name} (${at})`;
}

/** Asks what to do with one taken name; undefined stops the whole operation. */
async function getAnswer(
  host: FileManagerState,
  name: string,
  canReplace: boolean,
  remaining: number,
): Promise<ConflictAnswer | undefined> {
  let answer: ConflictAnswer | undefined;
  await host.withPart<typeof Dialogs>('dialogs', async (part) => {
    answer = await part.getConflictChoice(host, {
      name,
      canReplace,
      remaining,
    });
  });
  return answer;
}

/**
 * The entries to store, asking about each taken name. A repeated name inside
 * the batch, or a copy beside itself, is kept under a new name without asking.
 * Undefined when the user closed the question or the folder cannot be read.
 */
export async function getNameResults<T>(
  host: FileManagerState,
  folderId: string,
  entries: readonly NameEntry<T>[],
  pending: readonly string[] = [],
): Promise<NameResult<T>[] | undefined> {
  const items = await getFolderItems(host, folderId);
  if (!items) return undefined;
  const lower = (name: string) => name.toLocaleLowerCase();
  const there = new Map(items.map((item) => [lower(item.name), item]));
  const taken = new Set([...there.keys(), ...pending.map(lower)]);
  const results: NameResult<T>[] = [];
  let always: ConflictAnswer['choice'] | undefined;
  for (const [at, entry] of entries.entries()) {
    const { value, name, id } = entry;
    const existing = there.get(lower(name));
    let choice: ConflictAnswer['choice'] = 'keep';
    let replace: WarFileItem | undefined;
    if (existing && existing.id !== id) {
      const canReplace = entry.canReplace(existing);
      let next = always;
      if (!next || (next === 'replace' && !canReplace)) {
        const remaining = entries
          .slice(at + 1)
          .filter((other) => there.has(lower(other.name))).length;
        const answer = await getAnswer(host, name, canReplace, remaining);
        if (!answer) return undefined;
        next = answer.choice;
        if (answer.all) always = next;
      }
      choice = next;
      if (choice === 'skip') continue;
      if (choice === 'replace') replace = existing;
    }
    const isNew = replace || !taken.has(lower(name));
    const stored = isNew ? name : getFreeName(name, !!entry.isFolder, taken);
    if (replace) there.delete(lower(name));
    taken.add(lower(stored));
    results.push({
      value,
      name: stored,
      ...(replace ? { replace } : {}),
    });
  }
  return results;
}

/** True when an item allows being overwritten. */
export const isReplaceable = (
  host: FileManagerState,
  existing: WarFileItem,
): boolean =>
  host.permissions?.delete !== false &&
  existing.permissions?.delete !== false &&
  !(isFolder(existing) && existing.permissions?.upload === false);
