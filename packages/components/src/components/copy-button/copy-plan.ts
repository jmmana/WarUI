import { DEFAULT_MAX_LENGTH } from './copy-button-base-source-properties.js';
import type { CopyButtonHost } from './copy-button-host.js';
import {
  DEFAULT_MAX_BYTES,
  getToText,
  isThenable,
  CopyFailure,
} from './copy-button-constants.js';
import type { WarCopyItem } from './copy-security.js';
import type { Plan, WarCopySource, Later } from './copy-button-types.js';
import { getFinish } from './copy-read-source.js';
import { getImageBlob } from './copy-read-page-source.js';
import { getActiveFormat } from './copy-start.js';

/** Computes charLimit for WarCopyButton. */
export function getCharLimit(host: CopyButtonHost): number {
  return Number.isFinite(host.maxLength) && host.maxLength > 0
    ? host.maxLength
    : DEFAULT_MAX_LENGTH;
}
/** Computes byteLimit for WarCopyButton. */
export function getByteLimit(host: CopyButtonHost): number {
  return Number.isFinite(host.maxBytes) && host.maxBytes > 0
    ? host.maxBytes
    : DEFAULT_MAX_BYTES;
}
/** Computes the copy plan for the button or an item. */
export function computePlan(host: CopyButtonHost, item?: WarCopyItem): Plan {
  const fmt = getActiveFormat(host, item);
  if (!item && fmt === 'image') return computePlanImage(host);
  host.lastDataSummary = undefined;
  host.summaryNotice = '';
  const { raw, source } = item
    ? { raw: getToText(item.value), source: 'item' as WarCopySource }
    : host.read();
  const alreadySummarized = host.lastDataSummary !== undefined;
  const finished = isThenable(raw)
    ? Promise.resolve(raw).then((value) =>
        getFinish(host, value, fmt, alreadySummarized),
      )
    : getFinish(host, raw, fmt, alreadySummarized);
  if (isThenable(finished)) {
    const settled = Promise.resolve(finished);
    settled.catch(() => undefined); // reported through write()
    const text = settled.then((f) => f.text);
    text.catch(() => undefined);
    const rich = fmt === 'html' ? settled.then((f) => f.html ?? '') : undefined;
    rich?.catch(() => undefined);
    return { source, settled, text, html: rich };
  }
  return {
    source,
    settled: Promise.resolve(finished),
    text: finished.text,
    html: finished.html,
  };
}
/** Computes the copy plan for an image source. */
export function computePlanImage(host: CopyButtonHost): Plan {
  const source = host.image;
  if (!source) throw new CopyFailure('missing-target');
  const check = (blob: Blob): Blob => {
    if (blob.type !== 'image/png') throw new CopyFailure('invalid');
    if (!blob.size) throw new CopyFailure('empty');
    if (blob.size > getByteLimit(host)) throw new CopyFailure('too-large');
    return blob;
  };
  const image: Later<Blob> =
    source instanceof Blob
      ? check(source)
      : getImageBlob(host, host.resolve(source)).then(check);
  const settled = Promise.resolve(image).then(() => undefined);
  settled.catch(() => undefined);
  return { source: 'image', text: host.value, image, settled };
}
