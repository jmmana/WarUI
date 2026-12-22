/** Data adapter and script-free server markup; only the application calls these. */
import { safeUrl, type WarLightboxItem } from './lightbox-model.js';

export interface WarLightboxAdapter<T = unknown> {
  toModel(source: T): readonly WarLightboxItem[];
  fromModel(items: readonly WarLightboxItem[]): T;
}

/** Adapter for `{ url, name }[]` records. */
export const warLightboxFileAdapter: WarLightboxAdapter<
  readonly { url: string; name: string }[]
> = {
  toModel: (files) =>
    files.map((f) => ({ src: f.url, title: f.name, alt: f.name })),
  fromModel: (items) =>
    items.map((i) => ({ url: i.src ?? '', name: i.title ?? '' })),
};

/** Escapes text for markup. */
const formatHtmlText = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c,
  );

/** Server markup: plain links that still work without scripts. */
export function renderWarLightboxSsr(
  items: readonly WarLightboxItem[],
): string {
  const links = items
    .map(
      (i) =>
        `<a href="${formatHtmlText(safeUrl(i.src))}">${formatHtmlText(i.title ?? i.alt ?? '')}</a>`,
    )
    .join('');
  return `<war-lightbox>${links}</war-lightbox>`;
}
