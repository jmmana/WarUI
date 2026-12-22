export type TransferKey = unknown;
export type TransferKeyEquality = 'strict' | 'string';

export interface TransferFieldNames {
  key?: string;
  label?: string;
  description?: string;
  disabled?: string;
  locked?: string;
  disabledReason?: string;
  lockedReason?: string;
}

export interface TransferEntry {
  key: TransferKey;
  canon: unknown;
  item: unknown;
  label: string;
  description: string | undefined;
  disabled: boolean;
  locked: boolean;
  reason: string | undefined;
  missing?: boolean;
}

export interface TransferNormalizeOptions {
  fieldNames?: TransferFieldNames;
  getItemKey?: (item: unknown) => TransferKey;
  getItemLabel?: (item: unknown) => string;
  isItemDisabled?: (item: unknown) => boolean;
  isItemLocked?: (item: unknown) => boolean;
  keyEquality?: TransferKeyEquality;
  disabledField?: string;
  lockedField?: string;
  disabledReasonField?: string;
  lockedReasonField?: string;
}

export interface TransferIssue {
  type: 'duplicate-key' | 'missing-key' | 'invalid-item';
  keys: TransferKey[];
}

export interface TransferSkipped {
  key: TransferKey;
  reason: string;
}

/** Reads a dot-path such as `meta.code` from an object. */
/** Text of any key or label; objects are written as JSON. */
export function transferText(value: unknown): string {
  return typeof value === 'object' && value !== null
    ? JSON.stringify(value)
    : String(value);
}

export function transferPath(source: unknown, path: string): unknown {
  let value: unknown = source;
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object') return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

/** The comparable form of a key under the key equality mode. */
export function transferCanon(
  key: TransferKey,
  equality: TransferKeyEquality = 'strict',
): unknown {
  return equality === 'string' ? transferText(key) : key;
}

const isObject = (item: unknown): item is Record<string, unknown> =>
  item !== null && typeof item === 'object';

/** Turns raw items into entries, keeping the first of any duplicate key. */
/** Resolves the item field names, applying the legacy per-field options. */
function resolveTransferFields(options: TransferNormalizeOptions) {
  const f = options.fieldNames ?? {};
  return {
    key: f.key ?? 'key',
    label: f.label ?? 'label',
    description: f.description ?? 'description',
    disabled: f.disabled ?? options.disabledField ?? 'disabled',
    locked: f.locked ?? options.lockedField ?? 'locked',
    disabledReason:
      f.disabledReason ?? options.disabledReasonField ?? 'disabledReason',
    lockedReason: f.lockedReason ?? options.lockedReasonField ?? 'lockedReason',
  };
}

/** Builds one normalized entry for an item whose key was already resolved. */
function createTransferEntry(
  item: unknown,
  key: TransferKey,
  canon: unknown,
  options: TransferNormalizeOptions,
  fields: ReturnType<typeof resolveTransferFields>,
): TransferEntry {
  let label: unknown;
  if (options.getItemLabel) label = options.getItemLabel(item);
  else if (isObject(item)) label = transferPath(item, fields.label);
  else label = item;
  const object = isObject(item);
  const disabled = options.isItemDisabled
    ? options.isItemDisabled(item)
    : object && transferPath(item, fields.disabled) === true;
  const locked = options.isItemLocked
    ? options.isItemLocked(item)
    : object && transferPath(item, fields.locked) === true;
  const description = object
    ? transferPath(item, fields.description)
    : undefined;
  const why = object
    ? (transferPath(
        item,
        disabled ? fields.disabledReason : fields.lockedReason,
      ) as string | undefined)
    : undefined;
  return {
    key,
    canon,
    item,
    label:
      label === undefined || label === null
        ? transferText(key)
        : transferText(label),
    description:
      description === undefined || description === null
        ? undefined
        : transferText(description),
    disabled: Boolean(disabled),
    locked: Boolean(locked),
    reason: why,
  };
}

/** Gets transfer normalize. */
export function getTransferNormalize(
  items: readonly unknown[] | undefined,
  options: TransferNormalizeOptions = {},
): { entries: TransferEntry[]; issues: TransferIssue[] } {
  const fields = resolveTransferFields(options);
  const entries: TransferEntry[] = [];
  const seen = new Set<unknown>();
  const duplicates: TransferKey[] = [];
  const invalid: TransferKey[] = [];
  for (const item of items ?? []) {
    let key: TransferKey;
    if (options.getItemKey) key = options.getItemKey(item);
    else if (isObject(item)) key = transferPath(item, fields.key);
    else key = item;
    if (key === undefined || key === null) {
      invalid.push(item);
      continue;
    }
    const canon = transferCanon(key, options.keyEquality);
    if (seen.has(canon)) {
      duplicates.push(key);
      continue;
    }
    seen.add(canon);
    entries.push(createTransferEntry(item, key, canon, options, fields));
  }
  const issues: TransferIssue[] = [];
  if (duplicates.length)
    issues.push({ type: 'duplicate-key', keys: duplicates });
  if (invalid.length) issues.push({ type: 'invalid-item', keys: invalid });
  return { entries, issues };
}

export interface TransferPlanInput {
  keys: readonly TransferKey[];
  byCanon: ReadonlyMap<unknown, TransferEntry>;
  equality?: TransferKeyEquality;
  /** Canon keys currently in the origin list. */
  origin: ReadonlySet<unknown>;
  lockedBlocks?: boolean;
  /** How many more items the destination can take; Infinity when unbounded. */
  room?: number;
  /** How many items may leave the origin; Infinity when unbounded. */
  leaveRoom?: number;
  overflow?: 'truncate' | 'reject';
  destination?: ReadonlySet<unknown>;
}

export interface TransferPlan {
  accepted: TransferKey[];
  skipped: TransferSkipped[];
  limited:
    | {
        attempted: TransferKey[];
        accepted: TransferKey[];
        rejected: TransferKey[];
        limit: 'max' | 'min';
      }
    | undefined;
}

/** Decides which of the asked keys may move and why the others may not. */
export function transferPlanMove(input: TransferPlanInput): TransferPlan {
  const accepted: TransferKey[] = [];
  const skipped: TransferSkipped[] = [];
  const done = new Set<unknown>();
  for (const key of input.keys) {
    const canon = transferCanon(key, input.equality);
    if (done.has(canon)) continue;
    done.add(canon);
    const entry = input.byCanon.get(canon);
    if (!entry && !input.origin.has(canon))
      skipped.push({ key, reason: 'unknown' });
    else if (!input.origin.has(canon))
      skipped.push({ key, reason: 'not-in-origin' });
    else if (entry?.disabled) skipped.push({ key, reason: 'disabled' });
    else if (entry?.locked && input.lockedBlocks !== false)
      skipped.push({ key, reason: 'locked' });
    else if (input.destination?.has(canon))
      skipped.push({ key, reason: 'duplicate' });
    else accepted.push(entry ? entry.key : key);
  }
  const cap = Math.min(input.room ?? Infinity, input.leaveRoom ?? Infinity);
  if (accepted.length <= cap) return { accepted, skipped, limited: undefined };
  const limit =
    (input.room ?? Infinity) <= (input.leaveRoom ?? Infinity) ? 'max' : 'min';
  const attempted = [...accepted];
  const keep = input.overflow === 'reject' ? 0 : Math.max(0, cap);
  const rejected = accepted.splice(keep);
  for (const key of rejected)
    skipped.push({ key, reason: limit === 'max' ? 'limit' : 'minimum' });
  return {
    accepted,
    skipped,
    limited: { attempted, accepted: [...accepted], rejected, limit },
  };
}

/** Inclusive range of selectable keys between two positions in display order. */
export function transferRange(
  order: readonly TransferEntry[],
  from: unknown,
  to: unknown,
  selectable: (entry: TransferEntry) => boolean,
): TransferKey[] {
  const a = order.findIndex((e) => e.canon === from);
  const b = order.findIndex((e) => e.canon === to);
  if (a < 0 || b < 0) return [];
  const [lo, hi] = a < b ? [a, b] : [b, a];
  return order
    .slice(lo, hi + 1)
    .filter(selectable)
    .map((e) => e.key);
}

export { getTransferNormalize as transferNormalize };
