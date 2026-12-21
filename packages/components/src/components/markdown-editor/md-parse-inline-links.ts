import { parseLink as readLink } from './md-parse-links.js';
import {
  getBareUrlPattern as bareUrlPattern,
  plainOf,
  applySpanShift as shiftSpans,
} from './md-parse-text.js';
import { applyBufferedText, type Scan } from './md-parse-inline-scan.js';

/** Handles an image reference. */
export function getImage(scan: Scan): boolean {
  const { src, doc, depth } = scan;
  const l = readLink(src, scan.i + 1, doc, true);
  if (!l) return false;
  applyBufferedText(scan);
  scan.nodes.push({
    t: 'image',
    src: l.href,
    alt: plainOf(scan.parse(l.text, doc, depth + 1, true)),
    title: l.title,
  });
  scan.i = l.end;
  return true;
}

/** Handles a footnote reference or a link. */
export function getBracket(scan: Scan): boolean {
  const { src, doc, depth, i } = scan;
  if (doc.dialect.footnotes) {
    const f = /^\[\^([^\]\s]+)\]/.exec(src.slice(i));
    if (f) {
      applyBufferedText(scan);
      scan.nodes.push({ t: 'footref', id: f[1]! });
      scan.i += f[0].length;
      return true;
    }
  }
  const l = readLink(src, i, doc, false);
  if (!l) return false;
  applyBufferedText(scan);
  scan.nodes.push({
    t: 'link',
    href: l.href,
    title: l.title,
    c: shiftSpans(scan.parse(l.text, doc, depth + 1, true), i + 1),
  });
  scan.i = l.end;
  return true;
}

/** Handles an angle-bracket autolink, raw HTML tag or comment. */
export function getAngle(scan: Scan): boolean {
  const { src, i } = scan;
  const auto =
    /^<([a-zA-Z][a-zA-Z0-9+.-]{1,31}:[^\s<>]*|[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)>/.exec(
      src.slice(i),
    );
  if (auto) {
    applyBufferedText(scan);
    const target = auto[1]!;
    scan.nodes.push({
      t: 'link',
      href: target.includes(':') ? target : `mailto:${target}`,
      c: [{ t: 'text', v: target, pos: [i + 1, i + 1 + target.length] }],
      auto: true,
    });
    scan.i += auto[0].length;
    return true;
  }
  const tag =
    /^<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^<>]*)?\/?>|^<!--[\s\S]*?-->/.exec(
      src.slice(i),
    );
  if (!tag) return false;
  applyBufferedText(scan);
  scan.nodes.push({ t: 'html', v: tag[0] });
  scan.i += tag[0].length;
  return true;
}

/** Drops trailing punctuation from a bare URL, keeping a closing parenthesis that balances an opening one. */
export function getUrlTrail(match: string): string {
  let url = match;
  const trail = /[?!.,:*_~'";)]+$/.exec(url);
  if (!trail) return url;
  let cut = trail[0];
  while (
    cut.endsWith(')') &&
    (url.slice(0, url.length - cut.length + 1).match(/\(/g) ?? []).length >=
      (url.slice(0, url.length - cut.length + 1).match(/\)/g) ?? []).length
  )
    cut = cut.slice(0, -1);
  url = url.slice(0, url.length - cut.length);
  return url;
}

/** Handles a bare URL such as https://example.com or www.example.com. */
export function getBareUrl(scan: Scan): boolean {
  const { src, doc, i } = scan;
  const pattern = bareUrlPattern(doc.dialect.options.autolinks.protocols);
  if (
    !doc.dialect.autolinks ||
    scan.inLink ||
    !/[A-Za-z]/.test(src[i]!) ||
    !(i === 0 || /[\s*_~(>]/.test(src[i - 1]!)) ||
    !pattern.test(src.slice(i, i + 40))
  )
    return false;
  const url = getUrlTrail(pattern.exec(src.slice(i))![0]);
  if (url.length <= 4) return false;
  applyBufferedText(scan);
  const www = /^www\./i.test(url);
  doc.autolinks.push({
    href: www ? `http://${url}` : url,
    text: url,
    kind: www ? 'www' : 'url',
  });
  scan.nodes.push({
    t: 'link',
    href: www ? `http://${url}` : url,
    c: [{ t: 'text', v: url, pos: [i, i + url.length] }],
    auto: true,
  });
  scan.i += url.length;
  return true;
}

/** Handles an email address, using the buffered text as its local part. */
export function getEmail(scan: Scan): boolean {
  const { src, doc, i } = scan;
  if (!doc.dialect.autolinks || scan.inLink) return false;
  const local = /[A-Za-z0-9._+-]+$/.exec(scan.buf);
  const dom = /^@([\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,})/u.exec(
    src.slice(i),
  );
  if (!local || !dom) return false;
  scan.buf = scan.buf.slice(0, scan.buf.length - local[0].length);
  applyBufferedText(scan, i - local[0].length);
  scan.iterStart = i - local[0].length;
  const addr = `${local[0]}@${dom[1]}`;
  doc.autolinks.push({ href: `mailto:${addr}`, text: addr, kind: 'email' });
  scan.nodes.push({
    t: 'link',
    href: `mailto:${addr}`,
    c: [{ t: 'text', v: addr, pos: [i - local[0].length, i + dom[0].length] }],
    auto: true,
  });
  scan.i += dom[0].length;
  return true;
}
