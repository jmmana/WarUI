/**
 * Playground state (A14-F18): the options of a grid as a JSON schema, an
 * options form generated from that schema, a shareable URL that round-trips
 * the whole state, and a project export as a store-only zip. Nothing here
 * makes a network request.
 */
export type TreePlaygroundFramework =
  'html' | 'react' | 'angular' | 'vue' | 'svelte';

export interface TreePlaygroundState {
  options: Record<string, string | number | boolean>;
  framework: TreePlaygroundFramework;
  /** The data set, as JSON text. */
  data: string;
}

export interface TreePlaygroundOption {
  name: string;
  type: 'boolean' | 'number' | 'string';
  enum?: readonly string[];
  default: string | number | boolean;
  description: string;
  minimum?: number;
  maximum?: number;
}

/** The options the playground form offers. The schema is generated from this list. */
export const TREE_PLAYGROUND_OPTIONS: readonly TreePlaygroundOption[] = [
  {
    name: 'selectionMode',
    type: 'string',
    enum: ['none', 'single', 'multiple'],
    default: 'none',
    description: 'How rows are selected.',
  },
  {
    name: 'defaultExpandDepth',
    type: 'number',
    default: 1,
    minimum: 0,
    maximum: 10,
    description: 'Levels expanded at start.',
  },
  {
    name: 'density',
    type: 'string',
    enum: ['compact', 'default', 'comfortable'],
    default: 'default',
    description: 'Row density.',
  },
  {
    name: 'theme',
    type: 'string',
    enum: ['light', 'dark'],
    default: 'light',
    description: 'Colour theme.',
  },
  {
    name: 'testIds',
    type: 'boolean',
    default: false,
    description: 'Stamp stable test ids.',
  },
  {
    name: 'deterministic',
    type: 'boolean',
    default: false,
    description: 'Freeze motion and time.',
  },
];

export function treePlaygroundSchema(): Record<string, unknown> {
  const properties: Record<string, unknown> = {};
  for (const o of TREE_PLAYGROUND_OPTIONS)
    properties[o.name] = {
      type: o.type,
      default: o.default,
      description: o.description,
      ...(o.enum ? { enum: o.enum } : {}),
      ...(o.minimum !== undefined ? { minimum: o.minimum } : {}),
      ...(o.maximum !== undefined ? { maximum: o.maximum } : {}),
    };
  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'WarTreeGrid playground options',
    type: 'object',
    properties,
    additionalProperties: false,
  };
}

export interface TreeFormField {
  name: string;
  control: 'checkbox' | 'select' | 'number' | 'text';
  label: string;
  options?: readonly string[];
  min?: number;
  max?: number;
  value: string | number | boolean;
}

/** Builds the form description from the schema, never from a hand-written list. */
export function treeFormFromSchema(
  schema: Record<string, unknown>,
  values: Record<string, string | number | boolean> = {},
): TreeFormField[] {
  const props = schema['properties'] as Record<string, Record<string, unknown>>;
  return Object.entries(props).map(([name, p]) => {
    const def = p['default'] as string | number | boolean;
    const value = values[name] ?? def;
    const e = p['enum'] as readonly string[] | undefined;
    const control: TreeFormField['control'] = e
      ? 'select'
      : p['type'] === 'boolean'
        ? 'checkbox'
        : p['type'] === 'number'
          ? 'number'
          : 'text';
    return {
      name,
      control,
      label: typeof p['description'] === 'string' ? p['description'] : name,
      options: e,
      min: p['minimum'] as number | undefined,
      max: p['maximum'] as number | undefined,
      value,
    };
  });
}

/** Returns the problems of a state against the schema; empty when valid. */
export function treeValidatePlayground(state: TreePlaygroundState): string[] {
  const errors: string[] = [];
  const known = new Map(TREE_PLAYGROUND_OPTIONS.map((o) => [o.name, o]));
  for (const [k, v] of Object.entries(state.options)) {
    const o = known.get(k);
    if (!o) {
      errors.push(`unknown option "${k}"`);
      continue;
    }
    if (typeof v !== o.type) errors.push(`option "${k}" must be a ${o.type}`);
    else if (o.enum && !o.enum.includes(v as string))
      errors.push(`option "${k}" must be one of ${o.enum.join(', ')}`);
    else if (
      typeof v === 'number' &&
      ((o.minimum !== undefined && v < o.minimum) ||
        (o.maximum !== undefined && v > o.maximum))
    )
      errors.push(`option "${k}" is out of range`);
  }
  try {
    JSON.parse(state.data);
  } catch {
    errors.push('data is not valid JSON');
  }
  return errors;
}

const b64 = (s: string): string => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const unb64 = (s: string): string => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

/** The whole state as a URL fragment; restore gives the identical state back. */
export function treePlaygroundShare(state: TreePlaygroundState): string {
  return `#pg=${b64(JSON.stringify(state))}`;
}

export function treePlaygroundRestore(
  hash: string,
): TreePlaygroundState | undefined {
  const m = /^#?pg=([A-Za-z0-9_-]+)$/.exec(hash);
  if (!m) return undefined;
  try {
    const state = JSON.parse(unb64(m[1]!)) as TreePlaygroundState;
    return treeValidatePlayground(state).length ? undefined : state;
  } catch {
    return undefined;
  }
}

/** The defaults of every option. */
export function treePlaygroundDefaults(): TreePlaygroundState {
  return {
    options: Object.fromEntries(
      TREE_PLAYGROUND_OPTIONS.map((o) => [o.name, o.default]),
    ),
    framework: 'html',
    data: JSON.stringify([
      { id: 'a', name: 'Alpha', children: [{ id: 'a1', name: 'One' }] },
    ]),
  };
}
export { treeZip, treePlaygroundProject, treePlaygroundExportZip } from './tree-playground-export.js';
