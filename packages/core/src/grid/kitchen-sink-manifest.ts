/** Kitchen-sink manifest: which features are enabled and which conflict, so the combined demo stays valid. */
export function resolveGridKitchenSink(
  requested: readonly string[],
  conflicts: readonly (readonly [string, string])[] = [],
) {
  const enabled: string[] = [];
  const dropped: string[] = [];
  for (const f of requested) {
    const clash = conflicts.find(
      ([a, b]) =>
        (a === f && enabled.includes(b)) || (b === f && enabled.includes(a)),
    );
    if (clash || enabled.includes(f)) dropped.push(f);
    else enabled.push(f);
  }
  return { enabled, dropped, manifest: JSON.stringify({ features: enabled }) };
}
