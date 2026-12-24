import { type ReactiveController } from 'lit';
import type { ControllerHost } from './focus-utils.js';

export type LiveRegionPoliteness = 'polite' | 'assertive';

export interface LiveRegionOptions {
  /** `polite` waits for the user to be idle; `assertive` interrupts. Defaults to `polite`. */
  politeness?: LiveRegionPoliteness;
  /** Milliseconds to wait so rapid messages are grouped. Defaults to 150. */
  debounce?: number;
}

interface SharedRegion {
  element: HTMLElement;
  users: number;
}

const regions = new WeakMap<
  Document,
  Map<LiveRegionPoliteness, SharedRegion>
>();

const hiddenStyle: [string, string][] = [
  ['position', 'absolute'],
  ['inline-size', '1px'],
  ['block-size', '1px'],
  ['margin', '-1px'],
  ['padding', '0'],
  ['border', '0'],
  ['overflow', 'hidden'],
  ['clip-path', 'inset(50%)'],
  ['white-space', 'nowrap'],
];

function acquire(
  document: Document,
  politeness: LiveRegionPoliteness,
): HTMLElement {
  let byLevel = regions.get(document);
  if (!byLevel) {
    byLevel = new Map();
    regions.set(document, byLevel);
  }
  let shared = byLevel.get(politeness);
  if (!shared) {
    const element = document.createElement('div');
    element.setAttribute('data-war-live-region', politeness);
    element.setAttribute(
      'role',
      politeness === 'assertive' ? 'alert' : 'status',
    );
    element.setAttribute('aria-live', politeness);
    element.setAttribute('aria-atomic', 'true');
    // CSSOM calls stay allowed under a strict `style-src`; `cssText` would not.
    for (const [name, value] of hiddenStyle)
      element.style.setProperty(name, value);
    document.body.append(element);
    shared = { element, users: 0 };
    byLevel.set(politeness, shared);
  }
  shared.users += 1;
  return shared.element;
}

function release(document: Document, politeness: LiveRegionPoliteness): void {
  const byLevel = regions.get(document);
  const shared = byLevel?.get(politeness);
  if (!byLevel || !shared) return;
  shared.users -= 1;
  if (shared.users > 0) return;
  shared.element.remove();
  byLevel.delete(politeness);
}

/**
 * Announces status changes to assistive technology through a visually hidden
 * `aria-live` region appended to `document.body` (more reliable than a region
 * inside a shadow root). Messages sent within `debounce` milliseconds are
 * grouped and only the latest is announced; announcing the same text again
 * still re-announces. The region is shared per document and politeness level
 * and removed when the last host disconnects.
 *
 * @example
 * private readonly live = new LiveRegionController(this);
 * this.live.announce('3 items removed');
 */
export class LiveRegionController implements ReactiveController {
  private readonly politeness: LiveRegionPoliteness;
  delay: number;
  private region: HTMLElement | undefined;
  private document: Document | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private pending: string | undefined;

  constructor(
    private readonly host: ControllerHost,
    options: LiveRegionOptions = {},
  ) {
    this.politeness = options.politeness ?? 'polite';
    this.delay = Math.max(0, options.debounce ?? 150);
    host.addController(this);
    if (host.isConnected) this.hostConnected();
  }

  /** Queues a message. Ignored while the host is disconnected. */
  announce(message: string): void {
    if (!this.region) return;
    // A page may have emptied or swapped its body since the region went in.
    if (!this.region.isConnected) this.document?.body.append(this.region);
    this.pending = message;
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), this.delay);
  }

  /** Drops queued messages and empties the region. */
  clear(): void {
    this.cancel();
    if (this.region) this.region.textContent = '';
  }

  hostConnected(): void {
    if (this.region) return;
    const document = this.host.ownerDocument;
    if (!document?.body) return;
    this.document = document;
    this.region = acquire(document, this.politeness);
  }

  hostDisconnected(): void {
    this.cancel();
    if (!this.region || !this.document) return;
    release(this.document, this.politeness);
    this.region = undefined;
    this.document = undefined;
  }

  private cancel(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.pending = undefined;
  }

  private flush(): void {
    const region = this.region;
    const message = this.pending;
    this.timer = undefined;
    this.pending = undefined;
    if (!region || message === undefined) return;
    if (region.textContent === message) {
      // Identical text does not mutate the DOM; clear first so it is re-read.
      region.textContent = '';
      this.timer = setTimeout(() => {
        this.timer = undefined;
        region.textContent = message;
      }, 0);
      return;
    }
    region.textContent = message;
  }
}
