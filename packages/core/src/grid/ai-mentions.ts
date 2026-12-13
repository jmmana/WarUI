export interface WarGridMentionRecord {
  readonly id: string;
  readonly [field: string]: unknown;
}

/** Searches records by fields, limited to ids the user may see. */
export function searchMentions(
  records: readonly WarGridMentionRecord[],
  query: string,
  options: {
    searchFields: readonly string[];
    allowedIds?: ReadonlySet<string>;
    limit?: number;
  },
): WarGridMentionRecord[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return records
    .filter((r) => !options.allowedIds || options.allowedIds.has(r.id))
    .filter((r) =>
      options.searchFields.some((f) =>
        String(r[f] ?? '')
          .toLowerCase()
          .includes(q),
      ),
    )
    .slice(0, options.limit ?? 5);
}

/** Inserts a mention token carrying the record id. */
export function insertMention(
  text: string,
  record: WarGridMentionRecord,
  label: string,
): string {
  return `${text}@[${label}](${record.id})`;
}

/** Extracts the record ids mentioned in a message. */
export function parseMentions(text: string): { label: string; id: string }[] {
  return [...text.matchAll(/@\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => ({
    label: m[1] ?? '',
    id: m[2] ?? '',
  }));
}
