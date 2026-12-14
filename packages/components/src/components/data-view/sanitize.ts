const blocked = new Set([
  'script',
  'style',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'link',
  'meta',
  'base',
  'form',
  'foreignobject',
  'math',
  'noscript',
]);
const urlAttributes = new Set([
  'href',
  'src',
  'xlink:href',
  'action',
  'formaction',
  'srcset',
  'poster',
  'background',
]);

/** Removes scripts, event handlers and script URLs; keeps semantic markup. */
export function sanitizeDataViewHtml(markup: string): string {
  const template = document.createElement('template');
  template.innerHTML = markup;
  const clean = (root: ParentNode): void => {
    for (const element of [...root.querySelectorAll('*')]) {
      if (!element.isConnected && !root.contains(element)) continue;
      if (blocked.has(element.localName.toLowerCase())) {
        element.remove();
        continue;
      }
      for (const attribute of [...element.attributes]) {
        const name = attribute.name.toLowerCase();
        const value = attribute.value.replace(/[\s\u0000-\u001f]+/g, '');
        if (
          name.startsWith('on') ||
          name === 'style' ||
          name === 'srcdoc' ||
          (urlAttributes.has(name) &&
            /^(javascript|vbscript|data):/i.test(value))
        )
          element.removeAttribute(attribute.name);
      }
    }
  };
  clean(template.content);
  return template.innerHTML;
}

import { registerDataViewFeatures } from './features.js';
registerDataViewFeatures({ sanitizeDataViewHtml });
