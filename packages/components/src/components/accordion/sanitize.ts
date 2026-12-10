const blocked = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'link',
  'meta',
  'base',
  'form',
]);
const urlAttributes = new Set(['href', 'src', 'xlink:href', 'action']);

/**
 * Parses untrusted HTML into a fragment without scripts, event handlers or
 * `javascript:` URLs. Content is parsed inertly and never executed.
 */
export function sanitizeHtml(source: string): DocumentFragment {
  const doc = new DOMParser().parseFromString(
    `<!doctype html><body>${source}`,
    'text/html',
  );
  const fragment = document.createDocumentFragment();
  const clean = (node: Element): void => {
    for (const child of [...node.children]) {
      if (blocked.has(child.localName)) {
        child.remove();
        continue;
      }
      for (const attribute of [...child.attributes]) {
        const name = attribute.name.toLowerCase();
        const value = attribute.value.replace(/[\s\u0000-\u001f]/g, '');
        if (
          name.startsWith('on') ||
          (urlAttributes.has(name) &&
            /^(javascript|data|vbscript):/i.test(value))
        )
          child.removeAttribute(attribute.name);
      }
      clean(child);
    }
  };
  clean(doc.body);
  fragment.append(...doc.body.childNodes);
  return fragment;
}
