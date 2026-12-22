/** The value each element had before a wrapper first wrote the property. */
const defaults = new WeakMap<object, Map<PropertyKey, unknown>>();

/**
 * Writes a wrapper prop to its element. A prop that goes back to `undefined`
 * gets the element's own default again; one never set is left alone.
 */
export function syncProp<N extends object, K extends keyof N>(
  node: N,
  name: K,
  value: N[K] | undefined,
): void {
  let saved = defaults.get(node);
  if (value !== undefined) {
    if (!saved) defaults.set(node, (saved = new Map<PropertyKey, unknown>()));
    // An element not upgraded yet has no default to remember.
    if (!saved.has(name) && name in node) saved.set(name, node[name]);
    node[name] = value;
  } else if (saved?.has(name)) {
    node[name] = saved.get(name) as N[K];
    saved.delete(name);
  }
}
