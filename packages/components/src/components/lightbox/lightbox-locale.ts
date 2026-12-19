import type * as InfoPanel from './features/info-panel.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { formatLocaleValue } from '../../base/locale-format.js';
import { catalog } from './lightbox-constants.js';
import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

/** Computes language for WarLightbox. */
export function language(host: LightboxHost): string {
  return host.locale || host.localize.locale;
}

/** Executes text for WarLightbox. */
export function text(host: LightboxHost, key: string, values: MessageValues = {}): string {
  const own = host.messages?.[key];
  let text =
    own === undefined ? catalog.format(key, host.language, values) : own;
  if (own !== undefined)
    for (const [name, value] of Object.entries(values))
      text = text.split(`{${name}}`).join(String(value));
  return host.pseudoLocale
    ? (host.feature<typeof InfoPanel>('infoPanel')?.pseudoLocalize(text) ??
        text)
    : text;
}

/** Executes format for WarLightbox. */
export function format(host: LightboxHost, value: unknown): string {
  try {
    return formatLocaleValue(host, value);
  } catch (error) {
    host.fail(error);
    return String(value);
  }
}

/** Executes digits for WarLightbox. */
export function digits(host: LightboxHost, count: number): string {
  return new Intl.NumberFormat(host.language, {
    numberingSystem: host.numberingSystem || undefined,
  }).format(count);
}

/** Executes name for WarLightbox. */
export function name(host: LightboxHost, index = host.index): string {
  const item = host.slides[index];
  return item?.title || item?.alt || item?.caption || String(index + 1);
}

/** Computes counterText for WarLightbox. */
export function counterText(host: LightboxHost): string {
  return host.text('lightboxCounter', {
    index: host.digits(host.index + 1),
    count: host.digits(host.slides.length),
  });
}

/** Executes describe for WarLightbox. */
export function describe(host: LightboxHost): string {
  const item = host.current;
  if (!item) return host.text('lightboxEmpty');
  return [
    host.name(),
    item.caption !== host.name() ? item.caption : '',
    host.counterText,
  ]
    .filter(Boolean)
    .join('. ');
}

/** Executes describeChanges for WarLightbox. */
export function describeChanges(host: LightboxHost): string {
  const first = host.visited[0];
  if (first === undefined || host.visited.length < 2) return '';
  return `${host.text('lightboxChanged', {
    from: host.name(first),
    to: host.name(),
  })}. ${host.text('lightboxViewed', { count: new Set(host.visited).size })}`;
}

/** Executes speak for WarLightbox. */
export function speak(host: LightboxHost, message: string, level: 'minimal' | 'normal' | 'verbose' = 'normal',): void {
  const order = ['off', 'minimal', 'normal', 'verbose'];
  if (
    !host.announce ||
    order.indexOf(host.announceLevel) < order.indexOf(level)
  )
    return;
  host.live.announce(message);
  host.send('announce', { message });
}

/** Executes say for WarLightbox. */
export function say(host: LightboxHost, message: string): void {
  host.status = message;
  host.speak(message, 'minimal');
  host.requestUpdate();
}
