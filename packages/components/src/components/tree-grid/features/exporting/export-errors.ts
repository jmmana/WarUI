import { TreeExportError, type TreeExportErrorCode } from '../../tree-io.js';

/** Throws a TreeExportError with a code, a message and optional detail. */
export function throwExportError(
  code: TreeExportErrorCode,
  message: string,
  detail = {},
): never {
  throw new TreeExportError(code, message, detail);
}
