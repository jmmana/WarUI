import {
  getBacktickClose as findBacktickClose,
  parseLink as readLink,
  resolveEmphasis,
} from './md-parse-links.js';
import {
  applyAbbreviations,
  getBareUrlPattern as bareUrlPattern,
  type Delim,
  isPunct,
  isWs,
  mdDecodeEntities,
  mdEmoji,
  getMergedText as mergeText,
  plainOf,
  applySpanShift as shiftSpans,
} from './md-parse-text.js';
import { type MdDocument, type MdInline } from './md-parse-types.js';

/** Parses one run of inline source into inline nodes; `inLink` is true inside link text. */
export function parseInlineRun(
  src: string,
  doc: MdDocument,
  depth: number,
  inLink: boolean,
): MdInline[] {
  if (depth > 12 || src.length > 200000) return [{ t: 'text', v: src }];
  const nodes: MdInline[] = [];
  const delims: Delim[] = [];
  let buf = '';
  let segStart = 0;
  let iterStart = 0;
  let stamped = 0;
  let i = 0;
  const flush = (end = i): void => {
    if (buf) {
      nodes.push({ t: 'text', v: buf, pos: [segStart, end] });
      buf = '';
    }
  };
  /** Gives the nodes made by the last construct the span it covered. */
  const stamp = (): void => {
    for (; stamped < nodes.length; stamped++)
      nodes[stamped]!.pos ??= [iterStart, i];
  };
  const n = src.length;
  while (i < n) {
    stamp();
    if (buf === '') segStart = i;
    iterStart = i;
    const ch = src[i]!;
    if (ch === '\\' && i + 1 < n) {
      const next = src[i + 1]!;
      if (next === '\n') {
        flush();
        nodes.push({ t: 'br' });
        i += 2;
        continue;
      }
      if (isPunct(next)) {
        buf += next;
        i += 2;
        continue;
      }
    }
    if (ch === '`') {
      let run = 1;
      while (src[i + run] === '`') run++;
      const close = findBacktickClose(src, i + run, run);
      if (close >= 0) {
        flush();
        let code = src.slice(i + run, close).replace(/\n/g, ' ');
        if (/^ .* $/.test(code) && code.trim() !== '') code = code.slice(1, -1);
        nodes.push({ t: 'code', v: code });
        i = close + run;
        continue;
      }
      buf += '`'.repeat(run);
      i += run;
      continue;
    }
    if (ch === '!' && src[i + 1] === '[') {
      const l = readLink(src, i + 1, doc, true);
      if (l) {
        flush();
        nodes.push({
          t: 'image',
          src: l.href,
          alt: plainOf(inlineRun(l.text, doc, depth + 1, true)),
          title: l.title,
        });
        i = l.end;
        continue;
      }
    }
    if (ch === '[') {
      if (doc.dialect.footnotes) {
        const f = /^\[\^([^\]\s]+)\]/.exec(src.slice(i));
        if (f) {
          flush();
          nodes.push({ t: 'footref', id: f[1]! });
          i += f[0].length;
          continue;
        }
      }
      const l = readLink(src, i, doc, false);
      if (l) {
        flush();
        nodes.push({
          t: 'link',
          href: l.href,
          title: l.title,
          c: shiftSpans(inlineRun(l.text, doc, depth + 1, true), i + 1),
        });
        i = l.end;
        continue;
      }
    }
    if (ch === '<') {
      const auto =
        /^<([a-zA-Z][a-zA-Z0-9+.-]{1,31}:[^\s<>]*|[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)>/.exec(
          src.slice(i),
        );
      if (auto) {
        flush();
        const target = auto[1]!;
        nodes.push({
          t: 'link',
          href: target.includes(':') ? target : `mailto:${target}`,
          c: [{ t: 'text', v: target, pos: [i + 1, i + 1 + target.length] }],
          auto: true,
        });
        i += auto[0].length;
        continue;
      }
      const tag =
        /^<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^<>]*)?\/?>|^<!--[\s\S]*?-->/.exec(
          src.slice(i),
        );
      if (tag) {
        flush();
        nodes.push({ t: 'html', v: tag[0] });
        i += tag[0].length;
        continue;
      }
    }
    if (ch === '&') {
      const ent = /^&(?:#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]+);/i.exec(src.slice(i));
      if (ent) {
        buf += mdDecodeEntities(ent[0]);
        i += ent[0].length;
        continue;
      }
    }
    if (ch === '\n') {
      const hard = / {2,}$/.test(buf);
      buf = buf.replace(/ +$/, '');
      flush();
      if (hard) nodes.push({ t: 'br' });
      else buf += '\n';
      i++;
      while (src[i] === ' ') i++;
      continue;
    }
    if (doc.dialect.math && ch === '$') {
      const m = /^\$(?!\s)([^$\n]*?[^\s$\\])\$(?!\d)/.exec(src.slice(i));
      if (m) {
        flush();
        nodes.push({ t: 'math', v: m[1]! });
        i += m[0].length;
        continue;
      }
    }
    if (doc.dialect.emoji && ch === ':') {
      const m = /^:([a-z0-9_+-]+):/.exec(src.slice(i));
      if (m && mdEmoji[m[1]!]) {
        flush();
        nodes.push({ t: 'emoji', name: m[1]!, v: mdEmoji[m[1]!]! });
        i += m[0].length;
        continue;
      }
    }
    if (
      doc.dialect.autolinks &&
      !inLink &&
      /[A-Za-z]/.test(ch) &&
      (i === 0 || /[\s*_~(>]/.test(src[i - 1]!)) &&
      bareUrlPattern(doc.dialect.options.autolinks.protocols).test(
        src.slice(i, i + 40),
      )
    ) {
      const m = bareUrlPattern(doc.dialect.options.autolinks.protocols).exec(
        src.slice(i),
      )!;
      let url = m[0];
      const trail = /[?!.,:*_~'";)]+$/.exec(url);
      if (trail) {
        let cut = trail[0];
        // Keep a closing paren that balances an opening one.
        while (
          cut.endsWith(')') &&
          (url.slice(0, url.length - cut.length + 1).match(/\(/g) ?? [])
            .length >=
            (url.slice(0, url.length - cut.length + 1).match(/\)/g) ?? [])
              .length
        )
          cut = cut.slice(0, -1);
        url = url.slice(0, url.length - cut.length);
      }
      if (url.length > 4) {
        flush();
        const www = /^www\./i.test(url);
        doc.autolinks.push({
          href: www ? `http://${url}` : url,
          text: url,
          kind: www ? 'www' : 'url',
        });
        nodes.push({
          t: 'link',
          href: www ? `http://${url}` : url,
          c: [{ t: 'text', v: url, pos: [i, i + url.length] }],
          auto: true,
        });
        i += url.length;
        continue;
      }
    }
    if (doc.dialect.autolinks && !inLink && ch === '@') {
      // Email autolink: look back through the buffer for the local part.
      const local = /[A-Za-z0-9._+-]+$/.exec(buf);
      const dom = /^@([\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,})/u.exec(
        src.slice(i),
      );
      if (local && dom) {
        buf = buf.slice(0, buf.length - local[0].length);
        flush(i - local[0].length);
        iterStart = i - local[0].length;
        const addr = `${local[0]}@${dom[1]}`;
        doc.autolinks.push({
          href: `mailto:${addr}`,
          text: addr,
          kind: 'email',
        });
        nodes.push({
          t: 'link',
          href: `mailto:${addr}`,
          c: [
            {
              t: 'text',
              v: addr,
              pos: [i - local[0].length, i + dom[0].length],
            },
          ],
          auto: true,
        });
        i += dom[0].length;
        continue;
      }
    }
    if (ch === '*' || ch === '_' || (ch === '~' && doc.dialect.strikethrough)) {
      let run = 1;
      while (src[i + run] === ch) run++;
      if (
        ch === '~' &&
        (run > 2 ||
          (run === 1 && !doc.dialect.options.strikethrough.singleTilde))
      ) {
        buf += ch.repeat(run);
        i += run;
        continue;
      }
      const before = src[i - 1];
      const after = src[i + run];
      const leftFlank =
        !isWs(after) && (!isPunct(after) || isWs(before) || isPunct(before));
      const rightFlank =
        !isWs(before) && (!isPunct(before) || isWs(after) || isPunct(after));
      const open =
        ch === '_' ? leftFlank && (!rightFlank || isPunct(before)) : leftFlank;
      const close =
        ch === '_' ? rightFlank && (!leftFlank || isPunct(after)) : rightFlank;
      flush();
      const node: MdInline = { t: 'text', v: ch.repeat(run) };
      nodes.push(node);
      delims.push({ ch, count: run, orig: run, open, close, node });
      i += run;
      continue;
    }
    buf += ch;
    i++;
  }
  stamp();
  flush();
  stamp();
  for (const d of delims) d.start = d.node.pos?.[0] ?? 0;
  const resolved = resolveEmphasis(nodes, delims);
  return applyAbbreviations(mergeText(resolved), doc);
}

/** The recursive calls inside the run keep their original name. */
const inlineRun = parseInlineRun;

/** Parses inline markdown source into inline nodes. */
export function parseInline(src: string, doc: MdDocument): MdInline[] {
  return inlineRun(src, doc, 0, false);
}
