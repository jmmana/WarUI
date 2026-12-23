/** The schema adapter of WarMultiSelect (A15-F25). */
import type { MultiSelectIssue, MultiSelectSchemaResult } from './ms-validation.js';

/** A schema, or a function over one, as the field's `schemaAdapter` (A15-F25). */
export type MultiSelectSchemaAdapter = (
  values: readonly unknown[],
) => readonly MultiSelectIssue[] | Promise<readonly MultiSelectIssue[]>;

/**
 * Turns a `safeParse` or `safeParseAsync` schema into a `schemaAdapter`: every
 * schema issue comes back under the `schema` key.
 */
export function getMultiSelectSchemaAdapter(schema: {
  safeParse?(value: unknown): MultiSelectSchemaResult;
  safeParseAsync?(value: unknown): Promise<MultiSelectSchemaResult>;
}): MultiSelectSchemaAdapter {
  const toIssues = (r: MultiSelectSchemaResult): MultiSelectIssue[] =>
    r.success ? [] : r.error.issues.map((i) => ({ key: 'schema', message: i.message }));
  return (values) =>
    schema.safeParseAsync
      ? schema.safeParseAsync([...values]).then(toIssues)
      : toIssues(schema.safeParse!([...values]));
}
