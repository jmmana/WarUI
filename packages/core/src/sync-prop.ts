/** What the wrapper found on a property before it first wrote it. */
interface PropRecord {
  /** The element's own value, or `NOT_READY` when it could not be read. */
  readonly initial: unknown;
  isSet: boolean;
}

/** An element not upgraded yet has no default to remember. */
const NOT_READY = Symbol('not-ready');
const records = new WeakMap<object, Map<PropertyKey, PropRecord>>();

/**
 * Writes a framework wrapper's prop to its element. A prop that goes back to
 * `undefined` gets the element's own default again; one never set is left alone.
 */
export function syncProp<N extends object, K extends keyof N>(
  node: N,
  name: K,
  value: N[K] | undefined,
): void {
  let seen = records.get(node);
  let record = seen?.get(name);
  if (value !== undefined) {
    if (!seen) records.set(node, (seen = new Map<PropertyKey, PropRecord>()));
    // Read once, before the first write: later values are the wrapper's own.
    if (!record)
      seen.set(
        name,
        (record = { initial: name in node ? node[name] : NOT_READY, isSet: true }),
      );
    record.isSet = true;
    node[name] = value;
  } else if (record?.isSet) {
    record.isSet = false;
    if (record.initial !== NOT_READY) node[name] = record.initial as N[K];
  }
}

/** The list a wrapper last wrote to a property, with the items it then had. */
interface ListRecord {
  readonly list: readonly unknown[];
  readonly items: readonly unknown[];
}

const lists = new WeakMap<object, Map<PropertyKey, ListRecord>>();

const isSameList = (record: ListRecord | undefined, value: unknown) =>
  record !== undefined &&
  record.list === value &&
  record.items.length === record.list.length &&
  record.items.every((item, index) => item === record.list[index]);

/**
 * `syncProp` for a list the element also appends to, such as the messages of a
 * chat: the array the wrapper already wrote is not written over what the element
 * added. A new array, or new items in the same one, is written.
 */
export function syncListProp<N extends object, K extends keyof N>(
  node: N,
  name: K,
  value: N[K] | undefined,
): void {
  let seen = lists.get(node);
  if (isSameList(seen?.get(name), value)) return;
  if (Array.isArray(value)) {
    if (!seen) lists.set(node, (seen = new Map<PropertyKey, ListRecord>()));
    seen.set(name, { list: value, items: value.slice() });
  } else seen?.delete(name);
  syncProp(node, name, value);
}
