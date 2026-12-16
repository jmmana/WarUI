/** Canonical form of a BCP 47 tag, or `undefined` when it is invalid. */
export function getCanonicalLocale(tag: string | undefined): string | undefined {
  if (!tag) return undefined;
  try {
    return Intl.getCanonicalLocales(tag)[0];
  } catch {
    return undefined;
  }
}
