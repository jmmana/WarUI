/**
 * Validation from schemas that already exist (GRID-A15-F10 to F12): a JSON
 * Schema subset and a .NET DataAnnotations metadata document. Both return the
 * parts of the `validation` property of `<war-grid>`, with no library.
 */
import { GridConfigError } from './create-grid.js';
import type { RowValidator, Validator } from './validation-engine.js';
import type { ValidationRule } from './validation-rules.js';

type Row = Record<string, unknown>;

export interface SchemaValidation {
  readonly rules: Record<string, ValidationRule[]>;
  readonly rowValidators: RowValidator<Row>[];
  /** Checks a rule cannot express, such as the JSON type. */
  readonly validators: Record<string, Validator<Row>[]>;
  /** What the adapter could not translate; nothing is dropped silently. */
  readonly unsupported: string[];
}

/** JSON Schema keywords the adapter understands. */
export const schemaKeywordSupport = {
  cell: [
    'type',
    'minimum',
    'maximum',
    'pattern',
    'enum',
    'format',
    'minLength',
    'maxLength',
  ],
  row: ['required', 'dependentRequired'],
  annotation: ['title', 'description', '$schema', '$id', 'default', 'examples'],
} as const;

const empty = (value: unknown) =>
  value === null || value === undefined || value === '';

export function validationFromJsonSchema(
  schema: Readonly<Record<string, unknown>>,
  options: { readonly strict?: boolean } = {},
): SchemaValidation {
  const rules: Record<string, ValidationRule[]> = {};
  const rowValidators: RowValidator<Row>[] = [];
  const unsupported: string[] = [];
  const validators: Record<string, Validator<Row>[]> = {};
  const known = new Set<string>([
    ...schemaKeywordSupport.annotation,
    'type',
    'properties',
    'required',
    'dependentRequired',
  ]);
  for (const keyword of Object.keys(schema))
    if (!known.has(keyword)) unsupported.push(keyword);
  const required = new Set((schema['required'] as string[] | undefined) ?? []);
  const properties = (schema['properties'] ?? {}) as Record<string, Row>;
  for (const field of required)
    (rules[field] ??= []).push({ rule: 'required' });
  for (const [field, property] of Object.entries(properties)) {
    const list = (rules[field] ??= []);
    for (const [keyword, value] of Object.entries(property)) {
      const path = `properties.${field}.${keyword}`;
      if (keyword === 'minimum')
        list.push({ rule: 'min', value: value as number });
      else if (keyword === 'maximum')
        list.push({ rule: 'max', value: value as number });
      else if (keyword === 'minLength')
        list.push({ rule: 'minLength', value: value as number });
      else if (keyword === 'maxLength')
        list.push({ rule: 'maxLength', value: value as number });
      else if (keyword === 'pattern')
        list.push({ rule: 'pattern', pattern: value as string });
      else if (keyword === 'enum')
        list.push({ rule: 'oneOf', values: value as string[] });
      else if (keyword === 'format' && value === 'email')
        list.push({ rule: 'email' });
      else if (keyword === 'type' && value === 'integer')
        list.push({ rule: 'integer' });
      else if (
        keyword === 'type' &&
        (value === 'number' || value === 'string' || value === 'boolean')
      )
        (validators[field] ??= []).push((cell) =>
          empty(cell) || typeof cell === value
            ? undefined
            : `Expected a ${value}`,
        );
      else if (
        !(schemaKeywordSupport.annotation as readonly string[]).includes(
          keyword,
        )
      )
        unsupported.push(path);
    }
    if (!list.length) delete rules[field];
  }
  const dependent = schema['dependentRequired'] as
    Record<string, string[]> | undefined;
  for (const [field, needs] of Object.entries(dependent ?? {}))
    rowValidators.push((row) => {
      if (empty(row[field])) return undefined;
      const missing = needs.filter((name) => empty(row[name]));
      return missing.length
        ? `${missing.join(', ')} required with ${field}`
        : undefined;
    });
  if (options.strict && unsupported.length)
    throw new GridConfigError(
      'validationSchema',
      `unsupported keywords: ${unsupported.join(', ')}`,
    );
  return { rules, rowValidators, validators, unsupported };
}

/** One attribute of the documented DataAnnotations metadata contract. */
export interface AnnotationMetadata {
  readonly type: string;
  readonly errorMessage?: string;
  readonly [parameter: string]: unknown;
}

/** `{ version: 1, fields: { price: [{ type: 'Range', minimum: 1, maximum: 9 }] } }` */
export interface ValidationMetadata {
  readonly version: 1;
  readonly fields: Readonly<Record<string, readonly AnnotationMetadata[]>>;
}

export type AnnotationMap = Readonly<
  Record<string, (attribute: AnnotationMetadata) => ValidationRule[]>
>;

const annotations: AnnotationMap = {
  Required: () => [{ rule: 'required', trim: true }],
  Range: (a) => [
    { rule: 'min', value: Number(a['minimum']) },
    { rule: 'max', value: Number(a['maximum']) },
  ],
  StringLength: (a) => [
    { rule: 'maxLength', value: Number(a['maximumLength']) },
    ...(a['minimumLength']
      ? [
          {
            rule: 'minLength' as const,
            value: Number(a['minimumLength']),
          },
        ]
      : []),
  ],
  MinLength: (a) => [{ rule: 'minLength', value: Number(a['length']) }],
  MaxLength: (a) => [{ rule: 'maxLength', value: Number(a['length']) }],
  RegularExpression: (a) => [
    { rule: 'pattern', pattern: `^(?:${String(a['pattern'])})$` },
  ],
  EmailAddress: () => [{ rule: 'email' }],
};

export function validationFromAnnotations(
  metadata: ValidationMetadata,
  options: {
    /** Adds or replaces the mapping of an attribute. */
    readonly annotationMap?: AnnotationMap;
    /** Use the `errorMessage` sent by the server. Defaults to true. */
    readonly serverMessages?: boolean;
  } = {},
): Pick<SchemaValidation, 'rules' | 'unsupported'> {
  if ((metadata as { version?: unknown }).version !== 1)
    throw new GridConfigError('validationMetadata.version', 'expected 1');
  const map = { ...annotations, ...options.annotationMap };
  const rules: Record<string, ValidationRule[]> = {};
  const unsupported: string[] = [];
  for (const [field, list] of Object.entries(metadata.fields))
    for (const attribute of list) {
      const adapt = Object.hasOwn(map, attribute.type)
        ? map[attribute.type]
        : undefined;
      if (!adapt) {
        unsupported.push(`${field}.${attribute.type}`);
        continue;
      }
      const message =
        options.serverMessages === false ? undefined : attribute.errorMessage;
      (rules[field] ??= []).push(
        ...adapt(attribute).map((rule) =>
          message ? { ...rule, message } : rule,
        ),
      );
    }
  return { rules, unsupported };
}
