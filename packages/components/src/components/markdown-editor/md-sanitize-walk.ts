import { mdSafeUrl, applyRemovalNote, type MdSanitizeReport } from './md-sanitize.js';

export interface SanitizeContext {
  tags: Set<string>;
  attrs: Record<string, readonly string[]>;
  protocols: readonly string[];
  report: MdSanitizeReport;
}

/** Removes a disallowed element, keeping its children unless it is a dangerous container. */
function applyDisallowedElement(parent: Node, el: Element, tag: string, context: SanitizeContext): void {
  context.report.removedTags.push(tag);
  applyRemovalNote(context.report, 'tag', tag);
  if (
    /^(script|style|iframe|object|embed|svg|math|template|noscript|form|input|textarea|select|button|link|meta|base)$/.test(
      tag,
    )
  ) {
    parent.removeChild(el);
  } else {
    applyNodes(el, context);
    while (el.firstChild) parent.insertBefore(el.firstChild, el);
    parent.removeChild(el);
  }
}

/** Removes attributes that are not allowed, unsafe URLs and reserved ids or names. */
function applyCleanedAttributes(el: Element, tag: string, context: SanitizeContext): void {
  const { report } = context;
  const allowed = new Set([
    ...(context.attrs['*'] ?? []),
    ...(context.attrs[tag] ?? []),
  ]);
  for (const attr of [...el.attributes]) {
    const name = attr.name.toLowerCase();
    if (!allowed.has(name) || name.startsWith('on')) {
      report.removedAttributes.push(`${tag}[${name}]`);
      applyRemovalNote(report, 'attribute', `${tag}[${name}]`);
      el.removeAttribute(attr.name);
      continue;
    }
    if (name === 'href' || name === 'src') {
      const ok = mdSafeUrl(attr.value, context.protocols, {
        allowRelative: true,
      });
      if (ok === null) {
        report.blockedUrls.push(attr.value);
        applyRemovalNote(report, 'url', attr.value);
        el.removeAttribute(attr.name);
      }
    }
    if (
      (name === 'id' || name === 'name') &&
      /^(?:__proto__|constructor|document|window|location|cookie|body|forms?|attributes|children)$/i.test(
        attr.value,
      )
    ) {
      report.removedAttributes.push(`${tag}[${name}]`);
      applyRemovalNote(report, 'attribute', `${tag}[${name}]`);
      el.removeAttribute(attr.name);
    }
  }
}

/** Walks the children of a node, removing comments and cleaning or unwrapping elements. */
export function applyNodes(parent: Node, context: SanitizeContext): void {
  for (const child of [...parent.childNodes]) {
    if (child.nodeType === 8) {
      parent.removeChild(child);
      continue;
    }
    if (child.nodeType !== 1) continue;
    const el = child as Element;
    const tag = el.tagName.toLowerCase();
    if (!context.tags.has(tag)) {
      applyDisallowedElement(parent, el, tag, context);
      continue;
    }
    applyCleanedAttributes(el, tag, context);
    if (tag === 'a' && el.getAttribute('target') === '_blank')
      el.setAttribute('rel', 'noopener noreferrer');
    applyNodes(el, context);
  }
}
