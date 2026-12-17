import { getAdmonition, isBlockStart } from './md-parse-definitions.js';
import {
  ABBRDEF,
  ATX,
  DELIM,
  FENCE,
  FOOTDEF,
  HR,
  HTMLSTART,
  getIndent,
  isBlank,
  ITEM,
  REFDEF,
} from './md-parse-lines.js';
import { parseList } from './md-parse-list.js';
import {
  type MdAlign,
  type MdBlock,
  type MdDocument,
  type MdInline,
} from './md-parse-types.js';
import { parseInline } from './md-parse-inline-run.js';
import { splitRow } from './md-parse-text.js';

/** Parses the lines of a document (or container) into block nodes. */
export function parseBlocks(
  lines: string[],
  base: number,
  doc: MdDocument,
): MdBlock[] {
  const out: MdBlock[] = [];
  let i = 0;
  const n = lines.length;
  while (i < n) {
    const line = lines[i]!;
    if (isBlank(line)) {
      i++;
      continue;
    }
    // Fenced code.
    const fence = FENCE.exec(line);
    if (fence && !(fence[2]![0] === '`' && fence[3]!.includes('`'))) {
      const marker = fence[2]!;
      const indent = fence[1]!.length;
      const info = fence[3]!.trim();
      const body: string[] = [];
      let j = i + 1;
      let isClosed = false;
      while (j < n) {
        const t = lines[j]!.trim();
        if (
          t.length >= marker.length &&
          t[0] === marker[0] &&
          new RegExp(
            `^${marker[0] === '`' ? '`' : '~'}{${marker.length},}$`,
          ).test(t) &&
          getIndent(lines[j]!) < 4
        ) {
          isClosed = true;
          j++;
          break;
        }
        body.push(lines[j]!.slice(Math.min(indent, getIndent(lines[j]!))));
        j++;
      }
      out.push({
        t: 'code',
        lang: info.split(/\s+/)[0] ?? '',
        info,
        text: body.join('\n'),
        fenced: true,
        closed: isClosed,
        fence: marker,
        line: base + i,
        end: base + j,
      });
      if (!isClosed)
        doc.diagnostics.push({
          line: base + i,
          code: 'unclosed-fence',
          message: 'Code fence is never closed',
        });
      i = j;
      continue;
    }
    // Math block.
    if (doc.dialect.math && /^\s*\$\$/.test(line)) {
      const first = line.trim().slice(2);
      if (first.endsWith('$$') && first.length >= 2) {
        out.push({
          t: 'math',
          v: first.slice(0, -2).trim(),
          line: base + i,
          end: base + i + 1,
        });
        i++;
        continue;
      }
      const body: string[] = first ? [first] : [];
      let j = i + 1;
      while (j < n && !lines[j]!.trim().endsWith('$$')) body.push(lines[j++]!);
      if (j < n) {
        const last = lines[j]!.trim().slice(0, -2);
        if (last) body.push(last);
        j++;
      }
      out.push({
        t: 'math',
        v: body.join('\n'),
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // ATX heading.
    const atx = ATX.exec(line);
    if (atx) {
      const raw = atx[2] ?? '';
      out.push({
        t: 'heading',
        level: atx[1]!.length,
        c: parseInline(raw, doc),
        raw,
        line: base + i,
        end: base + i + 1,
      });
      i++;
      continue;
    }
    if (HR.test(line)) {
      out.push({
        t: 'hr',
        marker: line.trim(),
        line: base + i,
        end: base + i + 1,
      });
      i++;
      continue;
    }
    // Block quote.
    if (/^ {0,3}>/.test(line)) {
      const inner: string[] = [];
      let j = i;
      while (j < n) {
        const l = lines[j]!;
        if (/^ {0,3}>/.test(l)) inner.push(l.replace(/^ {0,3}> ?/, ''));
        else if (
          !isBlank(l) &&
          inner.length &&
          !isBlank(inner[inner.length - 1]!) &&
          !isBlockStart(l, doc, true)
        )
          inner.push(l);
        else break;
        j++;
      }
      const alert =
        doc.dialect.admonitions &&
        doc.dialect.options.admonitions.syntax !== 'container'
          ? /^ {0,3}\[!([A-Za-z][\w-]*)\]([+-])?[ \t]*(.*)$/.exec(
              inner[0] ?? '',
            )
          : null;
      const kind = alert?.[1]!.toLowerCase() ?? '';
      if (alert && doc.dialect.options.admonitions.types[kind]) {
        out.push({
          t: 'admonition',
          kind,
          title: alert[3]!.trim(),
          collapsible:
            alert[2] === '+' ? 'open' : alert[2] === '-' ? 'closed' : null,
          syntax: 'quote',
          children: parseBlocks(inner.slice(1), base + i + 1, doc),
          line: base + i,
          end: base + j,
        });
        i = j;
        continue;
      }
      out.push({
        t: 'quote',
        children: parseBlocks(inner, base + i, doc),
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // Admonition / custom container.
    if (doc.dialect.containers || doc.dialect.admonitions) {
      const c = /^(:{3,})\s*([\w-]+)?\s*(.*)$/.exec(line);
      const adm = c?.[2] ? getAdmonition(c[2], doc) : null;
      if (c && c[2] && (doc.dialect.containers || adm)) {
        const body: string[] = [];
        let j = i + 1;
        let fence = '';
        while (j < n) {
          const l = lines[j]!;
          const f = /^ {0,3}(`{3,}|~{3,})/.exec(l);
          if (fence) {
            if (f && f[1]![0] === fence[0] && f[1]!.length >= fence.length)
              fence = '';
          } else if (f) fence = f[1]!;
          else if (/^\s*(:{3,})\s*$/.test(l) && l.trim().length >= c[1]!.length)
            break;
          body.push(l);
          j++;
        }
        const closed = j < n;
        if (!closed)
          doc.diagnostics.push({
            line: base + i,
            code: 'unclosed-container',
            message: 'Container is never closed',
          });
        if (adm) {
          out.push({
            t: 'admonition',
            kind: adm.kind,
            title: c[3]!.trim(),
            collapsible: adm.collapsible,
            syntax: 'container',
            children: parseBlocks(body, base + i + 1, doc),
            line: base + i,
            end: base + j + (closed ? 1 : 0),
          });
          i = j + (closed ? 1 : 0);
          continue;
        }
        out.push({
          t: 'container',
          name: c[2],
          title: c[3]!.trim(),
          children: parseBlocks(body, base + i + 1, doc),
          line: base + i,
          end: base + j + (closed ? 1 : 0),
        });
        i = j + (closed ? 1 : 0);
        continue;
      }
    }
    // List.
    const item = ITEM.exec(line);
    if (item) {
      const r = parseList(lines, i, base, doc);
      out.push(r.block);
      i = r.next;
      continue;
    }
    // Footnote definition.
    if (doc.dialect.footnotes) {
      const f = FOOTDEF.exec(line);
      if (f) {
        const body = [f[2]!];
        let j = i + 1;
        while (
          j < n &&
          (isBlank(lines[j]!)
            ? isBlank(lines[j]!) && j + 1 < n && getIndent(lines[j + 1]!) >= 4
            : getIndent(lines[j]!) >= 4)
        ) {
          body.push(lines[j]!.replace(/^ {1,4}/, ''));
          j++;
        }
        doc.footnotes.push(f[1]!);
        out.push({
          t: 'footdef',
          id: f[1]!,
          children: parseBlocks(body, base + i, doc),
          line: base + i,
          end: base + j,
        });
        i = j;
        continue;
      }
    }
    if (doc.dialect.abbreviations) {
      const a = ABBRDEF.exec(line);
      if (a) {
        doc.abbrs.set(a[1]!, a[2]!.trim());
        i++;
        continue;
      }
    }
    // Reference definition.
    const ref = REFDEF.exec(line);
    if (ref && !/^\[\^/.test(line.trim())) {
      const key = ref[1]!.toLowerCase().replace(/\s+/g, ' ');
      if (!doc.refs.has(key))
        doc.refs.set(key, {
          href: ref[2]!.replace(/^<|>$/g, ''),
          title: ref[3] ?? ref[4] ?? ref[5],
        });
      i++;
      continue;
    }
    // Indented code.
    if (getIndent(line) >= 4) {
      const body: string[] = [];
      let j = i;
      while (j < n && (getIndent(lines[j]!) >= 4 || isBlank(lines[j]!))) {
        body.push(lines[j]!.slice(4));
        j++;
      }
      while (body.length && isBlank(body[body.length - 1]!)) {
        body.pop();
        j--;
      }
      out.push({
        t: 'code',
        lang: '',
        info: '',
        text: body.join('\n'),
        fenced: false,
        closed: true,
        fence: '',
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // Table.
    if (
      doc.dialect.tables &&
      line.includes('|') &&
      i + 1 < n &&
      DELIM.test(lines[i + 1]!) &&
      lines[i + 1]!.includes('-') &&
      splitRow(line).length === splitRow(lines[i + 1]!).length
    ) {
      const align = splitRow(lines[i + 1]!).map((c): MdAlign => {
        const l = c.startsWith(':');
        const r = c.endsWith(':');
        return l && r ? 'center' : r ? 'right' : l ? 'left' : null;
      });
      const headSrc = splitRow(line);
      const rowsSrc: string[][] = [];
      let j = i + 2;
      while (
        j < n &&
        !isBlank(lines[j]!) &&
        !isBlockStart(lines[j]!, doc, true)
      ) {
        const cells = splitRow(lines[j]!);
        while (cells.length < align.length) cells.push('');
        rowsSrc.push(cells.slice(0, align.length));
        j++;
      }
      out.push({
        t: 'table',
        align,
        head: headSrc.map((c) => parseInline(c, doc)),
        rows: rowsSrc.map((r) => r.map((c) => parseInline(c, doc))),
        source: [headSrc, ...rowsSrc],
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // HTML block.
    if (
      HTMLSTART.test(line) &&
      !/^ {0,3}<(?:a|span|em|strong|b|i|code)\b/i.test(line)
    ) {
      const body: string[] = [];
      let j = i;
      while (j < n && !isBlank(lines[j]!)) body.push(lines[j++]!);
      out.push({
        t: 'html',
        v: body.join('\n'),
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // Paragraph (with setext heading and definition list detection).
    const para: string[] = [line];
    let j = i + 1;
    let setext = 0;
    while (j < n) {
      const l = lines[j]!;
      if (isBlank(l)) break;
      if (/^ {0,3}=+\s*$/.test(l)) {
        setext = 1;
        j++;
        break;
      }
      if (/^ {0,3}-+\s*$/.test(l)) {
        setext = 2;
        j++;
        break;
      }
      if (isBlockStart(l, doc, true)) break;
      if (doc.dialect.definitionLists && /^ {0,3}:\s+/.test(l)) break;
      if (
        doc.dialect.tables &&
        l.includes('|') &&
        j + 1 < n &&
        DELIM.test(lines[j + 1]!) &&
        lines[j + 1]!.includes('-')
      )
        break;
      para.push(l);
      j++;
    }
    if (setext) {
      const raw = para.map((l) => l.trim()).join(' ');
      out.push({
        t: 'heading',
        level: setext,
        c: parseInline(raw, doc),
        raw,
        setext: true,
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    if (doc.dialect.definitionLists && para.length === 1) {
      const items: { term: MdInline[]; termRaw: string; defs: MdBlock[][] }[] =
        [];
      const DEF = /^ {0,3}:[ \t]+/;
      let k = i;
      const defAfter = (at: number): number =>
        at < n && DEF.test(lines[at]!)
          ? at
          : at + 1 < n && isBlank(lines[at]!) && DEF.test(lines[at + 1]!)
            ? at + 1
            : -1;
      while (
        k < n &&
        !isBlank(lines[k]!) &&
        !DEF.test(lines[k]!) &&
        defAfter(k + 1) >= 0
      ) {
        const defs: MdBlock[][] = [];
        const termAt = k;
        const term = parseInline(lines[k]!.trim(), doc);
        k = defAfter(k + 1);
        while (k < n && DEF.test(lines[k]!)) {
          const start = k;
          const body = [lines[k]!.replace(DEF, '')];
          k++;
          while (k < n) {
            const l = lines[k]!;
            if (!isBlank(l) && getIndent(l) >= 2) {
              body.push(l.replace(/^ {1,4}/, ''));
              k++;
            } else if (
              isBlank(l) &&
              k + 1 < n &&
              !isBlank(lines[k + 1]!) &&
              getIndent(lines[k + 1]!) >= 2
            ) {
              body.push('');
              k++;
            } else break;
          }
          defs.push(parseBlocks(body, base + start, doc));
          if (k < n && isBlank(lines[k]!) && defAfter(k) >= 0) k = defAfter(k);
        }
        items.push({ term, termRaw: lines[termAt]!.trim(), defs });
        while (
          k < n &&
          isBlank(lines[k]!) &&
          k + 1 < n &&
          !isBlank(lines[k + 1]!) &&
          defAfter(k + 2) >= 0
        )
          k++;
      }
      if (items.length) {
        out.push({ t: 'deflist', items, line: base + i, end: base + k });
        i = k;
        continue;
      }
    }
    const raw = para.map((l) => l.replace(/^\s+/, '')).join('\n');
    out.push({
      t: 'paragraph',
      c: parseInline(raw, doc),
      raw,
      line: base + i,
      end: base + j,
    });
    i = j;
  }
  return out;
}
