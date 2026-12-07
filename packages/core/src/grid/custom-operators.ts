import type { FilterAstLiteral } from './filter-ast-guard.js';
import { TranslationError } from './translator-core.js';

/** Binding API handed to translator hooks. Hooks cannot return raw value text: values go through bind(). */
export interface SqlBinder { readonly bind: (value: FilterAstLiteral) => string; readonly column: string }
export interface ODataBinder { readonly literal: (value: FilterAstLiteral, type?: 'string' | 'number') => string; readonly path: string }
export interface GraphQLBinder { readonly path: string }

export interface OperatorDefinition {
  /** Namespaced as `namespace:name` so it can never collide with a future built-in. */
  readonly name: string;
  /** Typed value schema: every argument must match. */
  readonly valueSchema: readonly { readonly name: string; readonly type: 'string' | 'number' | 'boolean' }[];
  readonly evaluate: (fieldValue: unknown, args: readonly FilterAstLiteral[]) => boolean;
  readonly translators: {
    readonly sql?: (b: SqlBinder, args: readonly FilterAstLiteral[]) => string;
    readonly odata?: (b: ODataBinder, args: readonly FilterAstLiteral[]) => string;
    readonly graphql?: (b: GraphQLBinder, args: readonly FilterAstLiteral[]) => Record<string, unknown>;
  };
}

/** A custom predicate that is AND-ed after the validated request. Field names go through the same columnMap. */
export interface CustomCondition { readonly operator: string; readonly field: string; readonly args: readonly FilterAstLiteral[] }

export interface OperatorRegistry {
  readonly registerOperator: (definition: OperatorDefinition) => void;
  readonly get: (name: string) => OperatorDefinition | undefined;
  readonly validate: (condition: CustomCondition) => void;
}

const nameRe = /^[a-z][a-z0-9]*:[A-Za-z][A-Za-z0-9]*$/;
const builtIns = new Set(['eq', 'neq', 'lt', 'lte', 'gt', 'gte', 'contains', 'startsWith', 'in', 'isNull']);

/** Registration is per instance, never global. */
export function createOperatorRegistry(): OperatorRegistry {
  const map = new Map<string, OperatorDefinition>();
  return {
    registerOperator(def) {
      if (!nameRe.test(def.name) || builtIns.has(def.name)) throw new RangeError('operator names must be namespaced as "namespace:name"');
      if (map.has(def.name)) throw new RangeError(`operator "${def.name}" already registered`);
      if (!def.valueSchema.length) throw new RangeError('operators must declare a value schema');
      map.set(def.name, def);
    },
    get: (name) => map.get(name),
    validate(c) {
      const def = map.get(c.operator);
      if (!def) throw new TranslationError('INVALID_QUERY', 'unknown operator');
      if (c.args.length !== def.valueSchema.length) throw new TranslationError('INVALID_LITERAL', 'wrong number of operator arguments');
      def.valueSchema.forEach((s, i) => {
        const v = c.args[i];
        const ok = s.type === 'number' ? typeof v === 'number' && Number.isFinite(v) : typeof v === s.type;
        if (!ok) throw new TranslationError('INVALID_LITERAL', `argument "${s.name}" must be ${s.type}`);
      });
    },
  };
}

export const unsupportedByTranslator = (operator: string, translator: string): TranslationError =>
  new TranslationError('OPERATOR_UNSUPPORTED_BY_TRANSLATOR', `operator "${operator}" has no ${translator} implementation`);
