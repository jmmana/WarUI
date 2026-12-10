export interface LanguagePack {
  readonly locale: string;
  readonly version?: number;
  readonly messages: Readonly<Record<string, string>>;
}

export interface PackIssue {
  readonly code:
    'locale' | 'missing-key' | 'unknown-key' | 'placeholder' | 'empty';
  readonly key?: string;
  readonly message: string;
}

const names = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1]!)
    .sort()
    .join(',');

/** Checks a community language pack against the English reference before it is loaded. */
export function validateLanguagePack(
  pack: LanguagePack,
  reference: Readonly<Record<string, string>>,
): PackIssue[] {
  const issues: PackIssue[] = [];
  try {
    Intl.getCanonicalLocales(pack.locale);
  } catch {
    issues.push({
      code: 'locale',
      message: `Invalid locale tag "${pack.locale}"`,
    });
  }
  for (const [key, source] of Object.entries(reference)) {
    const value = pack.messages[key];
    if (value === undefined)
      issues.push({ code: 'missing-key', key, message: `Missing key ${key}` });
    else if (value.trim() === '')
      issues.push({ code: 'empty', key, message: `Empty text for ${key}` });
    else if (names(value) !== names(source))
      issues.push({
        code: 'placeholder',
        key,
        message: `Placeholders of ${key} differ from the reference`,
      });
  }
  for (const key of Object.keys(pack.messages)) {
    if (!(key in reference))
      issues.push({ code: 'unknown-key', key, message: `Unknown key ${key}` });
  }
  return issues;
}

/** Loads a pack only when valid. Returns the merged table (reference fills gaps) or throws with all issues. */
export function loadLanguagePack(
  pack: LanguagePack,
  reference: Readonly<Record<string, string>>,
): Record<string, string> {
  const blocking = validateLanguagePack(pack, reference).filter(
    (i) => i.code !== 'missing-key' && i.code !== 'unknown-key',
  );
  if (blocking.length > 0)
    throw new Error(blocking.map((i) => i.message).join('; '));
  return { ...reference, ...pack.messages };
}
