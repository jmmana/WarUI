/** Paths of a values type, and the type each path holds. Types only. */

/** Values that are never opened into paths. */
type Leaf =
  | string
  | number
  | boolean
  | bigint
  | symbol
  | null
  | undefined
  | Date
  | ((...list: never[]) => unknown)
  | { arrayBuffer(): unknown }
  | { item(index: number): unknown; readonly length: number };

/** Paths are followed six keys deep, so recursive types end. A check of a
 * 200-field type stays under 2 s: see `form-type-check.test.ts` of the docs. */
type Next = [never, 0, 1, 2, 3, 4, 5];

/** An untyped form: any path and any value. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- `any` is what says "untyped" here
export type Untyped = any;

type IsAny<T> = 0 extends 1 & T ? true : false;

/** What follows a key: `.name`, `[0]` or `.0`, and so on down. */
type Below<T, D extends number> = [D] extends [never]
  ? never
  : T extends Leaf
    ? never
    : T extends readonly (infer Item)[]
      ? number extends T['length']
        ? Step<`[${number}]` | `.${number}`, NonNullable<Item>, D>
        : {
            [K in keyof T & `${number}`]: Step<
              `[${K}]` | `.${K}`,
              NonNullable<T[K]>,
              D
            >;
          }[keyof T & `${number}`]
      : {
          [K in keyof T & string]: Step<`.${K}`, NonNullable<T[K]>, D>;
        }[keyof T & string];

type Step<Head extends string, T, D extends number> =
  Head | `${Head}${Below<T, Next[D]>}`;

/** Every path of `T`, to six keys deep; any text for an untyped form. */
export type WarFormFieldPath<T> =
  IsAny<T> extends true
    ? string
    : T extends Leaf
      ? never
      : {
          [K in keyof T & string]: K | `${K}${Below<NonNullable<T[K]>, 4>}`;
        }[keyof T & string];

/** `a[0].b` as `a.0.b`. */
type Dotted<P extends string> = P extends `${infer A}[${infer B}]${infer C}`
  ? Dotted<`${A}.${B}${C}`>
  : P;

type Get<T, K extends string> = T extends null | undefined
  ? undefined
  : T extends readonly (infer Item)[]
    ? K extends keyof T
      ? T[K]
      : K extends `${number}`
        ? Item
        : never
    : K extends keyof T
      ? T[K]
      : never;

type At<T, P extends string> = P extends `${infer K}.${infer Rest}`
  ? At<Get<T, K>, Rest>
  : Get<T, P>;

/** The type the path `P` of `T` holds. */
export type WarFormFieldPathValue<T, P extends string> =
  IsAny<T> extends true ? Untyped : At<T, Dotted<P>>;

/** What `watch()` takes: a path of `T`, or a pattern with `*`. */
export type WarFormWatchPath<T> = WarFormFieldPath<T> | `${string}*${string}`;
