import { type MdFrontMatterFormat } from './md-frontmatter.js';
import {
  ABBRDEF,
  ATX,
  FENCE,
  FOOTDEF,
  HR,
  HTMLSTART,
  getIndent,
  ITEM,
  REFDEF,
} from './md-parse-lines.js';
import { type MdBlock, type MdDocument } from './md-parse-types.js';

/** Reference and abbreviation definitions may follow their uses, so they are read first. */
export function getDefinitions(
  lines: string[],
  from: number,
  doc: MdDocument,
): void {
  let fence = '';
  for (let i = from; i < lines.length; i++) {
    const l = lines[i]!;
    const f = FENCE.exec(l);
    if (f) {
      if (!fence) fence = f[2]![0]!;
      else if (f[2]![0] === fence && !f[3]!.trim()) fence = '';
      continue;
    }
    if (fence || getIndent(l) >= 4) continue;
    const ref = REFDEF.exec(l);
    if (ref && !/^\s*\[\^/.test(l)) {
      const key = ref[1]!.toLowerCase().replace(/\s+/g, ' ');
      if (!doc.refs.has(key))
        doc.refs.set(key, {
          href: ref[2]!.replace(/^<|>$/g, ''),
          title: ref[3] ?? ref[4] ?? ref[5],
        });
      continue;
    }
    if (doc.dialect.abbreviations) {
      const a = ABBRDEF.exec(l);
      if (a) doc.abbrs.set(a[1]!, a[2]!.trim());
    }
  }
}

/** Reads the front matter block at the top of the lines, if the dialect has it. */
export function parseFrontMatter(
  lines: string[],
  formats: readonly MdFrontMatterFormat[],
): { block: MdBlock; next: number } | null {
  const open = lines[0]?.trim();
  if (
    (open !== '---' || !formats.includes('yaml')) &&
    (open !== '+++' || !formats.includes('toml'))
  )
    return null;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i]!.trim() === open) {
      return {
        block: {
          t: 'frontmatter',
          format: open === '---' ? 'yaml' : 'toml',
          v: lines.slice(1, i).join('\n'),
          line: 0,
          end: i + 1,
        },
        next: i + 1,
      };
    }
  }
  return null;
}

/** True when the line starts a new block that can interrupt a paragraph. */
export function isBlockStart(
  line: string,
  doc: MdDocument,
  inPara: boolean,
): boolean {
  if (line.length > 4096) return false;
  if (FENCE.test(line) || ATX.test(line) || HR.test(line)) return true;
  if (/^ {0,3}>/.test(line)) return true;
  const m = ITEM.exec(line);
  if (m) {
    if (!inPara) return true;
    // A list can only interrupt a paragraph when it is not empty and an ordered list starts at 1.
    return (
      m[4]!.trim() !== '' && (/^[-*+]/.test(m[2]!) || /^1[.)]/.test(m[2]!))
    );
  }
  if (doc.dialect.containers && /^:{3,}\s*\S*/.test(line)) return true;
  if (doc.dialect.math && /^\s*\$\$/.test(line)) return true;
  if (doc.dialect.footnotes && FOOTDEF.test(line)) return true;
  return (
    HTMLSTART.test(line) &&
    !/^ {0,3}<(?:a|span|em|strong|b|i|code)\b/i.test(line)
  );
}

/** Reads a container name such as warning or note- as an admonition type, when that type is known. */
export function getAdmonition(
  name: string,
  doc: MdDocument,
): { kind: string; collapsible: 'closed' | null } | null {
  if (!doc.dialect.admonitions) return null;
  const syntax = doc.dialect.options.admonitions.syntax;
  if (syntax === 'quote') return null;
  const lower = name.toLowerCase();
  const types = doc.dialect.options.admonitions.types;
  if (types[lower]) return { kind: lower, collapsible: null };
  if (lower.endsWith('-') && types[lower.slice(0, -1)])
    return { kind: lower.slice(0, -1), collapsible: 'closed' };
  return null;
}
