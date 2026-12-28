/** Makes one form field from each parameter type, and reads it back. */
export interface Param {
  name: string;
  type: string;
  optional: boolean;
}

export type Input =
  'number' | 'text' | 'checkbox' | 'select' | 'key' | 'json' | 'sample';

export interface Field {
  param: Param;
  input: Input;
  options?: string[];
  /** What the field holds at first. An empty optional field passes nothing. */
  start: string;
}

const LITERALS = /^"[^"]*"( \| "[^"]*")*$|^-?\d+( \| -?\d+)+$/;
const CALLABLE =
  /=>|HTMLElement|ShadowRoot|Template|Comparator|Operator|Callback|\{\}/;

/** Values a form cannot type: the console passes one of its own. */
export const SAMPLES: Record<string, () => unknown> = {
  predicate: () => (_item: unknown, key: unknown) => Number(key) % 2 === 0,
  comparator: () => (a: unknown, b: unknown) =>
    String(a).localeCompare(String(b)),
  operator: () => (value: unknown, expected: unknown) => value === expected,
  fn: () => () => undefined,
  listener: () => () => undefined,
  overlay: () => document.createElement('div'),
  target: () => document.createElement('div').attachShadow({ mode: 'open' }),
  template: () => 'A sample template',
  markup: () => 'Sample <b>text</b>',
};

const STARTS: Record<string, string> = {
  key: '2',
  from: '2',
  to: '4',
  keys: '[2, 3]',
  keyPath: '["even"]',
  index: '5',
  toIndex: '0',
  fromIndex: '0',
  level: '1',
  page: '1',
  width: '600',
  gap: '8',
  height: '48',
  scrollTop: '0',
  viewport: '400',
  velocity: '1',
  size: '20',
  field: 'name',
  column: 'name',
  name: 'Sample',
  id: 'sample',
  query: 'Item 1',
  text: 'Item 1',
  value: 'Sample',
  message: 'Sample message',
  template: 'Row {n}',
  scope: 'name',
  tag: 'es',
  type: 'war-selection-change',
  input: '2',
  item: '{"id": 2, "name": "Changed"}',
  items: '[{"id": 2000, "name": "Added"}]',
  values: '{"id": 2001, "name": "New"}',
};

const STRUCTURED: Record<string, string> = {
  WarDataViewItem: '{"id": 2000, "name": "Added"}',
  WarDataViewRowColumn: '{"field": "name", "label": "Name"}',
  WarDataViewSortDescriptor: '{"field": "name", "direction": "asc"}',
  WarDataViewTransaction: '{"add": [{"id": 3000, "name": "Added"}]}',
  WarDataViewScrollState:
    '{"version": 1, "index": 5, "anchorOffset": 0, "scrollTop": 100}',
  WarDataViewQueryState:
    '{"v": 1, "search": "Item 1", "sort": [], "facets": {}, "scope": ""}',
  WarDataViewState: '{"v": 1, "selection": {"keys": [2]}}',
  WarDataViewViewState:
    '{"v": 1, "groupBy": [], "sort": [], "collapsedGroups": [], "expandedGroups": [], "search": "Item 1", "facets": {}}',
  WarDataViewFilterExpression:
    '{"field": "name", "operator": "contains", "value": "1"}',
};

function getInput({ name, type }: Param): Input {
  if (name in SAMPLES && CALLABLE.test(type)) return 'sample';
  if (type === 'boolean') return 'checkbox';
  if (type === 'number') return 'number';
  if (LITERALS.test(type)) return 'select';
  if (type === 'string' || type === 'K') return 'text';
  if (type === 'WarDataViewKey') return 'key';
  return 'json';
}

export function getField(param: Param): Field {
  const input = getInput(param);
  const field: Field = { param, input, start: '' };
  if (input === 'select') {
    field.options = param.type.split(' | ').map((one) => one.replace(/"/g, ''));
    field.start = field.options[0]!;
  } else if (input === 'checkbox') field.start = 'false';
  else if (input === 'json') {
    const bare = param.type.split(' | ')[0]!;
    field.start = STRUCTURED[bare] ?? STARTS[param.name] ?? '{}';
  } else if (input !== 'sample') field.start = STARTS[param.name] ?? '1';
  return field;
}

export type Parsed = { value: unknown } | { error: string };

function parseJson(param: Param, text: string): Parsed {
  const isList = /\[\]$/.test(param.type.split(' | ')[0]!);
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    // A union that also takes a plain word, such as a key or "all".
    const takesWords =
      /\b(string|WarDataViewKey|WarDataViewFacetValue)\b|^\{\}$/;
    if (!isList && takesWords.test(param.type) && !/^[[{]/.test(text))
      return { value: text };
    return { error: `${param.name} must be JSON` };
  }
  if (isList && !Array.isArray(value))
    return { error: `${param.name} must be a JSON array` };
  return { value };
}

/** The value of a field, or why it cannot be passed. */
export function parseArg(field: Field, raw: string): Parsed {
  const { param, input, options } = field;
  if (input === 'sample') return { value: SAMPLES[param.name]!() };
  if (input === 'checkbox') return { value: raw === 'true' };
  const text = raw.trim();
  if (!text)
    return param.optional
      ? { value: undefined }
      : { error: `${param.name} is required` };
  if (input === 'number')
    return Number.isFinite(Number(text))
      ? { value: Number(text) }
      : { error: `${param.name} must be a number` };
  if (input === 'select')
    return options!.includes(text)
      ? { value: /^-?\d+$/.test(text) ? Number(text) : text }
      : { error: `${param.name} must be one of ${options!.join(', ')}` };
  if (input === 'text') return { value: raw };
  if (input === 'key')
    return { value: /^-?\d+$/.test(text) ? Number(text) : text };
  return parseJson(param, text);
}

/** The arguments of a call, or the first reason to refuse it. */
export function readArgs(
  fields: readonly Field[],
  raws: readonly string[],
): { args: unknown[] } | { error: string } {
  const args: unknown[] = [];
  for (const [at, field] of fields.entries()) {
    const parsed = parseArg(field, raws[at] ?? field.start);
    if ('error' in parsed) return parsed;
    args.push(parsed.value);
  }
  while (args.length && args.at(-1) === undefined) args.pop();
  return { args };
}
