/** What an adornment template receives. */
/** Accents vowels and pads the text so untranslated strings stand out. */
export function getAutoCompletePseudo(text: string): string {
  const body = text.replace(
    /[aeiouAEIOU]/g,
    (c) => 'áéíóúÁÉÍÓÚ'['aeiouAEIOU'.indexOf(c)] ?? c,
  );
  return `[${body}${'~'.repeat(Math.ceil(text.length * 0.3))}]`;
}

/** Joins several group fields (`['region', 'country']`) into one `Europe › Germany` section key. */
export function getNestedGroupKey(
  fields: readonly string[],
): (item: unknown) => string | null {
  return (item) => {
    const parts: string[] = [];
    for (const field of fields) {
      const value = (item as Record<string, unknown> | null)?.[field];
      if (value === undefined || value === null || value === '') break;
      parts.push(
        typeof value === 'string' ||
          typeof value === 'number' ||
          typeof value === 'boolean' ||
          typeof value === 'bigint'
          ? String(value)
          : JSON.stringify(value),
      );
    }
    return parts.length > 0 ? parts.join(' › ') : null;
  };
}

export const prefixed = new Map<string, number>();
