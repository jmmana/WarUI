import type { FieldsHost } from './features.js';
import { type TemplateResult, html } from 'lit';
import { rec, say } from './war-color-picker-intel-internals.js';

/* Eyedropper -------------------------------------------------------------- */
interface EyeDropperLike {
  open(options?: { signal?: AbortSignal }): Promise<{ sRGBHex: string }>;
}

const active = new WeakMap<FieldsHost, AbortController>();

export const eyedropperActive = new WeakSet<FieldsHost>();

const dropperCtor = (host: FieldsHost) =>
  (rec(host).eyeDropperImpl as (new () => EyeDropperLike) | undefined) ??
  (
    host.ownerDocument.defaultView as unknown as {
      EyeDropper?: new () => EyeDropperLike;
    }
  )?.EyeDropper;

export const supported = (host: FieldsHost) => Boolean(dropperCtor(host));

const dropperFailed = (host: FieldsHost, reason: string, error?: unknown) =>
  (
    rec(host).onEyeDropperError as
      ((reason: string, error?: unknown) => void) | undefined
  )?.(reason, error);

export async function openEyedropper(
  host: FieldsHost,
  options: { signal?: AbortSignal } = {},
): Promise<string | undefined> {
  const Ctor = dropperCtor(host);
  if (!Ctor || host.disabled || host.readonly) {
    host.event('eyedropperError', { reason: 'unsupported' });
    dropperFailed(host, 'unsupported');
    return undefined;
  }
  const controller = new AbortController();
  options.signal?.addEventListener('abort', () => controller.abort(), {
    once: true,
  });
  active.set(host, controller);
  eyedropperActive.add(host);
  host.event('eyedropperStart', {});
  host.requestUpdate();
  try {
    const { sRGBHex } = await new Ctor().open({ signal: controller.signal });
    rec(host).inputSource = 'eyedropper';
    host.setColor(sRGBHex);
    rec(host).inputSource = undefined;
    host.event('eyedropperPick', { color: sRGBHex });
    return sRGBHex;
  } catch (error) {
    const aborted = (error as { name?: string })?.name === 'AbortError';
    host.event(aborted ? 'eyedropperCancel' : 'eyedropperError', {
      reason: aborted ? 'cancelled' : 'failed',
      error,
    });
    if (!aborted) dropperFailed(host, 'failed', error);
    return undefined;
  } finally {
    active.delete(host);
    eyedropperActive.delete(host);
    host.requestUpdate();
  }
}

/** Samples one pixel of an image or canvas at a client point (the fallback source). */
function sampleSource(
  host: FieldsHost,
  source: HTMLImageElement | HTMLCanvasElement,
  clientX: number,
  clientY: number,
): string | undefined {
  const box = source.getBoundingClientRect();
  const width =
    (source as HTMLCanvasElement).width ||
    (source as HTMLImageElement).naturalWidth;
  const height =
    (source as HTMLCanvasElement).height ||
    (source as HTMLImageElement).naturalHeight;
  if (!box.width || !box.height || !width || !height) return undefined;
  const canvas = host.ownerDocument.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return undefined;
  ctx.drawImage(source, 0, 0);
  const x = Math.min(
    width - 1,
    Math.max(0, Math.floor(((clientX - box.left) / box.width) * width)),
  );
  const y = Math.min(
    height - 1,
    Math.max(0, Math.floor(((clientY - box.top) / box.height) * height)),
  );
  const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
  return `#${[r, g, b].map((n) => n!.toString(16).padStart(2, '0')).join('')}`;
}

export function eyedropper(host: FieldsHost): TemplateResult | undefined {
  const h = rec(host);
  if (!h.eyedropper) return undefined;
  const label =
    (h.eyedropperButtonLabel as string | undefined) ?? say(host, 'eyedropper');
  const fallback =
    typeof h.eyedropperFallback === 'string' ? h.eyedropperFallback : 'hide';
  if (supported(host))
    return html`<button
      type="button"
      class="eye"
      aria-label=${label}
      aria-pressed=${eyedropperActive.has(host) ? 'true' : 'false'}
      ?disabled=${host.disabled || host.readonly}
      @click=${() => {
        if (eyedropperActive.has(host)) active.get(host)?.abort();
        else void openEyedropper(host);
      }}
    >
      ${label}
    </button>`;
  if (fallback === 'message')
    return html`<span class="eye-note" role="note"
      >${h.eyedropperUnsupportedText ?? say(host, 'unsupported')}</span
    >`;
  if (fallback === 'source') {
    const source = h.eyedropperFallbackSource as
      HTMLImageElement | HTMLCanvasElement | undefined;
    if (source)
      return html`<button
        type="button"
        class="eye"
        @click=${() => {
          const once = (e: Event) => {
            const p = e as MouseEvent;
            const hex = sampleSource(host, source, p.clientX, p.clientY);
            if (hex) {
              host.setColor(hex);
              host.event('eyedropperPick', { color: hex, source: 'fallback' });
            }
          };
          source.addEventListener('click', once, { once: true });
          host.event('eyedropperStart', { source: 'fallback' });
        }}
      >
        ${label}
      </button>`;
  }
  return undefined;
}
