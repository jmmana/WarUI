import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { safeUrl } from './lightbox-model.js';
import type { WarLightboxToolbarItem } from './lightbox-types.js';
import type { WarLightbox } from './war-lightbox.js';

export const catalog = new Messages();

export const sizeTargets = new Map<Element, () => void>();

/** Open lightboxes, the last one is on top. */
export const stack: WarLightbox[] = [];

export const DEFAULT_TOOLBAR: readonly WarLightboxToolbarItem[] = [
  'zoom',
  'fullscreen',
];

/** Keeps formatting markup and drops scripts, handlers and unsafe links. */
export function sanitize(source: string, doc: Document): string {
  const template = doc.createElement('template');
  template.innerHTML = source;
  for (const node of template.content.querySelectorAll('*')) {
    if (
      /^(script|style|iframe|object|embed|link|meta|base|form)$/i.test(
        node.tagName,
      )
    ) {
      node.remove();
      continue;
    }
    for (const { name, value } of [...node.attributes])
      if (
        name.startsWith('on') ||
        name === 'srcdoc' ||
        (/^(href|src|action|formaction|xlink:href)$/.test(name) &&
          !safeUrl(value))
      )
        node.removeAttribute(name);
  }
  return template.innerHTML;
}
