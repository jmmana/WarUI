/** Resolves column info markdown from a static description or a provider, with a fallback. */
export async function resolveGridColumnInfo(
  column: { id: string; descriptionMarkdown?: string },
  provider?: (id: string) => Promise<string | undefined> | string | undefined,
): Promise<string> {
  if (column.descriptionMarkdown) return column.descriptionMarkdown;
  try {
    return (await provider?.(column.id)) ?? `No description for ${column.id}.`;
  } catch {
    return `Description for ${column.id} is unavailable.`;
  }
}
