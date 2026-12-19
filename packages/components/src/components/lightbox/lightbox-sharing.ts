import { html } from 'lit';
import { safeUrl } from './lightbox-model.js';
import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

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

/** Executes print for WarLightbox. */
export function print(host: LightboxHost): void {
  host.printing = true;
  host.requestUpdate();
  host.count('print');
  void host.updateComplete.then(() => {
    const view = host.ownerDocument.defaultView;
    const frame = host.ownerDocument.createElement('iframe');
    frame.style.cssText =
      'position:fixed;inline-size:0;block-size:0;border:0';
    host.ownerDocument.body.append(frame);
    const doc = frame.contentDocument;
    if (!doc || !view) {
      frame.remove();
      return;
    }
    const indexes =
      host.printLayout === 'sheet'
        ? host.slides.map((_, i) => i)
        : [host.index];
    for (const i of indexes) {
      const figure = doc.createElement('figure');
      const image = doc.createElement('img');
      image.src = host.source(i);
      image.alt = host.name(i);
      image.style.maxWidth = host.printLayout === 'sheet' ? '30%' : '100%';
      const caption = doc.createElement('figcaption');
      caption.textContent = host.name(i);
      figure.append(image, caption);
      doc.body.append(figure);
    }
    host.later(
      'print',
      () => {
        frame.contentWindow?.print?.();
        frame.remove();
      },
      300,
    );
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
