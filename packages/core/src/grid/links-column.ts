export interface WarGridLinkItem {
  readonly label: string;
  readonly href: string;
}

/** Extracts link items from a cell value (array of strings/objects or a delimited string); unsafe schemes are dropped. */
export function getGridLinkItems(
  value: unknown,
  allowedSchemes: readonly string[] = ['http', 'https', 'mailto'],
): WarGridLinkItem[] {
  const raw = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/[\s,;]+/)
      : [];
  return raw
    .map((v): WarGridLinkItem | undefined =>
      typeof v === 'string'
        ? { label: v.replace(/^[a-z]+:\/\//i, ''), href: v }
        : v && typeof v === 'object' && 'href' in v
          ? {
              label: String(
                (v as { label?: unknown }).label ??
                  (v as { href: unknown }).href,
              ),
              href: String((v as { href: unknown }).href),
            }
          : undefined,
    )
    .filter(
      (l): l is WarGridLinkItem =>
        !!l &&
        allowedSchemes.includes(
          /^([a-z][a-z0-9+.-]*):/i.exec(l.href)?.[1]?.toLowerCase() ?? '',
        ),
    );
}
