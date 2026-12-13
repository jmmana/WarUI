export interface WarGridFileEditorOptions {
  readonly accept?: readonly string[];
  readonly multiple?: boolean;
  readonly maxSizeBytes?: number;
}

/** Validates chosen files against the editor options (extension or MIME wildcard, count and size). */
export function validateGridFiles(
  files: readonly { name: string; type: string; size: number }[],
  options: WarGridFileEditorOptions = {},
): { accepted: string[]; errors: string[] } {
  const accepted: string[] = [];
  const errors: string[] = [];
  const list = options.multiple ? files : files.slice(0, 1);
  if (!options.multiple && files.length > 1)
    errors.push('Only one file may be chosen');
  for (const f of list) {
    const okType =
      !options.accept?.length ||
      options.accept.some((a) =>
        a.startsWith('.')
          ? f.name.toLowerCase().endsWith(a.toLowerCase())
          : a.endsWith('/*')
            ? f.type.startsWith(a.slice(0, -1))
            : f.type === a,
      );
    if (!okType) errors.push(`${f.name}: type not allowed`);
    else if (
      options.maxSizeBytes !== undefined &&
      f.size > options.maxSizeBytes
    )
      errors.push(`${f.name}: larger than ${options.maxSizeBytes} bytes`);
    else accepted.push(f.name);
  }
  return { accepted, errors };
}
