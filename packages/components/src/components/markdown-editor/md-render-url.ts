import { type MdRenderOptions } from './md-render-types.js';
import {
  mdDefaultProtocols,
  mdSafeUrl,
  type MdSanitizeReport,
} from './md-sanitize.js';

/** Checks a link or image address against the url policy; null when blocked. */
export function resolveMarkdownUrl(
  ctx: { opts: MdRenderOptions; report?: MdSanitizeReport },
  url: string,
  kind: 'link' | 'image',
): string | null {
  const protocols = ctx.opts.protocols ?? mdDefaultProtocols;
  let target = url;
  if (ctx.opts.resolveUrl) target = ctx.opts.resolveUrl(url, kind);
  else if (
    ctx.opts.baseUrl &&
    !/^[a-z][a-z0-9+.-]*:|^#/i.test(url.trim()) &&
    !url.startsWith('//')
  ) {
    try {
      target = new URL(url, ctx.opts.baseUrl).href;
    } catch {
      target = url;
    }
  }
  const safe = mdSafeUrl(target, protocols, {
    allowDataImages: kind === 'image' && ctx.opts.allowDataImages,
  });
  if (safe === null) ctx.report?.blockedUrls.push(url);
  return safe;
}

export { resolveMarkdownUrl as mdUrl };
