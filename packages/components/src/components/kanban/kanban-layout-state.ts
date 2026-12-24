/** True when a layout, object or JSON, has the version that can be read. */
export function isLayoutState(value: unknown, version: number): boolean {
  try {
    const state: unknown =
      typeof value === 'string' ? JSON.parse(value) : value;
    return (state as { version?: unknown } | null)?.version === version;
  } catch {
    return false;
  }
}
