export interface WarGridSchemaField {
  readonly name: string;
  readonly type: string;
  readonly relation?: { readonly fields: readonly WarGridSchemaField[] };
}
export interface WarGridSchemaColumn {
  readonly id: string;
  readonly header: string;
  readonly type: string;
}

/** Generates columns from a schema, optionally expanding relations and omitting fields. */
export function generateGridSchemaColumns(
  fields: readonly WarGridSchemaField[],
  options: { expandRelations?: boolean; omit?: readonly string[] } = {},
  prefix = '',
): WarGridSchemaColumn[] {
  return fields.flatMap((f) => {
    const id = prefix ? `${prefix}.${f.name}` : f.name;
    if (options.omit?.includes(id)) return [];
    if (f.relation)
      return options.expandRelations
        ? generateGridSchemaColumns(f.relation.fields, options, id)
        : [];
    return [
      {
        id,
        header: id
          .split('.')
          .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
          .join(' '),
        type: f.type,
      },
    ];
  });
}
