/** Reading the arguments of a function, shared by the function files. */
import { SheetError, isSheetError } from '../grid/sheet-errors.js';
import {
  first,
  isRange,
  toNumber,
  toText,
  type FunctionRegistry,
  type Scalar,
  type SheetArg,
} from '../grid/sheet-functions.js';

export const numberArg = (arg: SheetArg | undefined): number => {
  const n = toNumber(first(arg));
  if (isSheetError(n)) throw n;
  return n;
};
export const textArg = (arg: SheetArg | undefined): string =>
  toText(first(arg));
export const cellsOf = (arg: SheetArg | undefined): readonly Scalar[] =>
  arg === undefined ? [] : isRange(arg) ? arg.values : [arg];
export const finiteResult = (n: number): Scalar =>
  Number.isFinite(n) ? n : new SheetError('#NUM!');

type Define = (
  name: string,
  minArgs: number,
  maxArgs: number | undefined,
  impl: (args: readonly SheetArg[]) => Scalar,
) => void;

/** A short way to register a pure function. */
export const definer =
  (registry: FunctionRegistry): Define =>
  (name, minArgs, maxArgs, impl) =>
    registry.register({ name, minArgs, maxArgs, impl: (args) => impl(args) });
