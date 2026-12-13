/** Formats an object cell as compact or indented JSON with a length cap and safe handling of cycles and BigInt. */
export function formatGridJson(
  value: unknown,
  options: { indent?: number; maxLength?: number } = {},
): string {
  const seen = new WeakSet<object>();
  const text =
    JSON.stringify(
      value,
      (_k, v: unknown) => {
        if (typeof v === 'bigint') return v.toString();
        if (v && typeof v === 'object') {
          if (seen.has(v)) return '[Circular]';
          seen.add(v);
        }
        return v;
      },
      options.indent ?? 0,
    ) ?? String(value);
  const max = options.maxLength ?? Infinity;
  return text.length > max ? `${text.slice(0, Math.max(0, max - 1))}…` : text;
}
