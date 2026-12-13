/** Independently authored API-name mappings; no third-party implementation is included. */
export const warButtonMigrationMap = {
  mui: { contained: 'solid', outlined: 'outline', text: 'text' },
  antd: { primary: 'solid', default: 'outline', dashed: 'outline', text: 'text', link: 'link' },
  chakra: { solid: 'solid', outline: 'outline', ghost: 'ghost', link: 'link' },
  bootstrap: { primary: 'solid', secondary: 'solid', 'outline-primary': 'outline', link: 'link' },
} as const;
export type WarButtonMigrationLibrary = keyof typeof warButtonMigrationMap;
export interface WarButtonMigrationResult {
  code: string;
  attributes: Record<string, string | true>;
  label: string;
  notes: string[];
}
const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
/** Converts one static JSX Button to native custom-element markup, never evaluating input. */
export function warButtonMigrate(library: WarButtonMigrationLibrary, source: string): WarButtonMigrationResult {
  const notes = ['WarButton defaults to type="button". Loading suppresses activation; review width and disabled focus behavior.'];
  const attributes: Record<string, string | true> = {};
  if (source.length > 20000) return { code: '', attributes, label: '', notes: ['Input exceeds the 20,000 character limit.'] };
  const match = /^\s*<Button\b([^<>]*)>([^<>]*)<\/Button>\s*$/.exec(source);
  if (!match) return { code: '', attributes, label: '', notes: ['Manual migration: expected one Button with static text children.'] };
  const props = match[1] ?? '';
  const pattern = /\s+([\w-]+)(?:\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\}))?/gy;
  let offset = 0;
  while (offset < props.length) {
    if (!props.slice(offset).trim()) break;
    pattern.lastIndex = offset;
    const prop = pattern.exec(props);
    if (!prop) { notes.push(`Manual migration: unsupported syntax ${props.slice(offset)}`); break; }
    offset = pattern.lastIndex;
    const name = prop[1] ?? '';
    const raw = prop[2];
    if (raw?.startsWith('{')) { notes.push(`Manual migration: dynamic ${name}=${raw}`); continue; }
    const value = raw ? raw.slice(1, -1) : true;
    if (['disabled', 'loading', 'isLoading'].includes(name)) {
      if (value === true) attributes[name === 'isLoading' ? 'loading' : name] = true;
      else notes.push(`Manual migration: ${name} must be boolean.`);
    } else if (name === 'variant' || (library === 'antd' && name === 'type')) {
      const mappings: Readonly<Record<string, string>> = warButtonMigrationMap[library];
      const mapped = typeof value === 'string' ? mappings[value] : undefined;
      if (mapped) attributes.variant = mapped;
      else notes.push(`Manual migration: unmapped ${name}=${String(value)}`);
    } else if (name === 'size') {
      const sizes: Record<string, string> = { small: 'sm', medium: 'md', large: 'lg', sm: 'sm', md: 'md', lg: 'lg' };
      if (typeof value === 'string' && sizes[value]) attributes.size = sizes[value];
      else notes.push(`Manual migration: unmapped size=${String(value)}`);
    } else if (['href', 'id', 'aria-label'].includes(name) && typeof value === 'string') attributes[name] = value;
    else notes.push(`Manual migration: unmapped ${name}=${String(value)}`);
  }
  notes.push(`${library}: review theme colors and icon slots; source tokens and icon components require manual migration.`);
  const label = match[2] ?? '';
  const attrs = Object.entries(attributes).map(([key, value]) => value === true ? ` ${key}` : ` ${key}="${escape(value)}"`).join('');
  return { code: `<war-button${attrs}>${escape(label)}</war-button>`, attributes, label, notes };
}

export const warButtonDeprecationPolicy = { introducedMajor: 2, removalMajor: 4, replacement: 'variant', code: 'DEPRECATED_PROP' } as const;
export interface WarButtonLegacyProps {
  /** @deprecated Use variant. Removal is scheduled for major version 4. */
  kind?: string;
  variant?: string;
}
/** A caller owns the session set, preventing shared state across SSR requests. */
export function warButtonResolveDeprecatedProps(props: WarButtonLegacyProps, warned: Set<string>, warn: (message: string) => void, development = true): string | undefined {
  if (props.kind !== undefined && development && !warned.has('kind')) {
    warned.add('kind');
    warn('DEPRECATED_PROP: kind → variant; removal in v4. variant wins when both are supplied.');
  }
  return props.variant ?? props.kind;
}

/** Conservative offline transform. Dynamic/spread input is preserved for explicit review. */
export function warButtonCodemod(source: string): { code: string; notes: string[]; diff: string } {
  const notes: string[] = [];
  if (source.length > 100000) return { code: source, notes: ['Input exceeds 100,000 characters.'], diff: '' };
  // Only custom-element markup is automatically rewritten; JSX needs a project-aware parser.
  const code = source.replace(/<war-button\b[^>]*>/g, (tag) => {
    if (/[{}]/.test(tag)) { notes.push('Manual review: dynamic or spread attributes.'); return tag; }
    if (!/\skind\s*=/.test(tag)) return tag;
    if (/\svariant\s*=/.test(tag)) { notes.push('Manual review: conflicting kind and variant.'); return tag; }
    return tag.replace(/\skind(?=\s*=)/, ' variant');
  });
  if (/<[A-Z]/.test(source)) notes.push('Manual review: JSX, import aliases and local wrappers require a project-aware parser.');
  return { code, notes, diff: code === source ? '' : `--- before\n+++ after\n-${source}\n+${code}` };
}
