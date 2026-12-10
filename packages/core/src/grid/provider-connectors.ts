export interface ProviderEdit {
  readonly key: string;
  readonly field: string;
  readonly value: unknown;
}

export type ProviderEditResult =
  | { readonly state: 'accepted'; readonly edit: ProviderEdit }
  | {
      readonly state: 'rejected';
      readonly edit: ProviderEdit;
      readonly reason: string;
    };

export type ProviderWriter = (
  edit: ProviderEdit,
  credentials: { token: string },
) => Promise<void>;

/** First value row is the header. Row keys are the sheet row numbers, starting at `firstRow` + 1. */
export function mapSheetsRange(
  values: readonly (readonly unknown[])[],
  firstRow = 1,
): { key: string; row: Record<string, unknown> }[] {
  const [header, ...body] = values;
  if (!header) return [];
  return body.map((cells, i) => {
    const row: Record<string, unknown> = {};
    header.forEach((h, c) => (row[String(h)] = cells[c] ?? null));
    return { key: String(firstRow + 1 + i), row };
  });
}

/** Document id is the key. Fields are copied, `id` is added when the document has none. */
export function mapFirestoreDocuments(
  docs: readonly { id: string; data: Record<string, unknown> }[],
): { key: string; row: Record<string, unknown> }[] {
  return docs.map((d) => ({ key: d.id, row: { id: d.id, ...d.data } }));
}

/** The credential provider runs per write so expired tokens are never reused. */
export async function writeProviderEdit(
  edit: ProviderEdit,
  getCredentials: () => Promise<{ token: string } | undefined>,
  write: ProviderWriter,
): Promise<ProviderEditResult> {
  try {
    const credentials = await getCredentials();
    if (!credentials)
      return { state: 'rejected', edit, reason: 'No credentials' };
    await write(edit, credentials);
    return { state: 'accepted', edit };
  } catch (error) {
    return {
      state: 'rejected',
      edit,
      reason: error instanceof Error ? error.message : 'Write failed',
    };
  }
}
