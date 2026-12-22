import 'lit';
import { safeUrl } from './lightbox-model.js';
import type { LightboxHost } from './lightbox-host.js';

/** Executes copyLink for WarLightbox. */
export async function copyLink(host: LightboxHost): Promise<boolean> {
  try {
    await host.ownerDocument.defaultView!.navigator.clipboard.writeText(
      host.getUrl(),
    );
    host.say(host.text('lightboxCopied'));
    return true;
  } catch {
    host.say(host.getUrl());
    return false;
  }
}

/** Executes share for WarLightbox. */
export async function share(host: LightboxHost): Promise<boolean> {
  const navigator = host.ownerDocument.defaultView?.navigator;
  if (navigator?.share) {
    try {
      await navigator.share({ title: host.name(), url: host.getUrl() });
      host.say(host.text('lightboxShared'));
      return true;
    } catch {
      return false;
    }
  }
  return host.copyLink();
}

/** Executes openOriginal for WarLightbox. */
export function openOriginal(host: LightboxHost): string {
  const url = host.source(host.index);
  if (url) host.ownerDocument.defaultView?.open(url, '_blank', 'noopener');
  return url;
}

/** Prints the current slide, or all of them as a sheet. */
export function handlePrint(host: LightboxHost): void {
  host.printing = true;
  host.requestUpdate();
  host.count('print');
  void host.updateComplete.then(async () => {
    const { renderPrintFrame } = await import('./lightbox-print.js');
    renderPrintFrame(host);
  });
}

/** Executes exportSet for WarLightbox. */
export function exportSet(host: LightboxHost): string {
  const escape = (text: string) =>
    text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const figures = host.slides
    .map(
      (item, i) =>
        `<figure><img src="${escape(safeUrl(item.thumb ?? item.src))}" alt="${escape(host.name(i))}" width="200"><figcaption>${i + 1}. ${escape(host.name(i))}</figcaption></figure>`,
    )
    .join('\n');
  return `<!doctype html>\n<title>${escape(host.label || host.text('lightboxLabel'))}</title>\n${figures}\n`;
}

/** Executes showHelp for WarLightbox. */
export function showHelp(host: LightboxHost): void {
  host.panel = host.panel === 'help' ? null : 'help';
  host.requestUpdate();
}

/** Executes showOverview for WarLightbox. */
export function showOverview(host: LightboxHost): void {
  host.panel = host.panel === 'overview' ? null : 'overview';
  host.requestUpdate();
}

/** Executes toggleInfo for WarLightbox. */
export function toggleInfo(host: LightboxHost): void {
  host.showInfo = !(host.showInfo ?? host.infoPanel);
  host.savePreferences();
  host.requestUpdate();
}
