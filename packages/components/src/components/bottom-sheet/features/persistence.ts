/**
 * BottomSheet detent storage persistence, scroll restoration and scroll anchoring.
 * Roadmap IDs: BSHT-A05-F01, BSHT-A05-F02, BSHT-A05-F03, BSHT-A05-F04.
 */
import type {
  WarBottomSheet,
  WarBottomSheetActionDetail,
} from '../war-bottom-sheet.js';
import type { BottomSheetInternals } from './internals.js';

const internal = (host: WarBottomSheet) =>
  host as unknown as BottomSheetInternals;

const savedScroll = new Map<string, number>();

function storage(host: WarBottomSheet): Storage | undefined {
  try {
    return host.ownerDocument.defaultView?.localStorage;
  } catch {
    return undefined;
  }
}

export function saveSnap(host: WarBottomSheet, snapPoint: string): void {
  if (!host.storageKey) return;
  storage(host)?.setItem(
    `war-sheet:${host.storageKey}`,
    JSON.stringify({ v: 1, snapPoint }),
  );
}

export function clearSnap(host: WarBottomSheet): void {
  if (!host.storageKey) return;
  storage(host)?.removeItem(`war-sheet:${host.storageKey}`);
}

export function storedSnap(host: WarBottomSheet): string {
  if (!host.storageKey) return '';
  try {
    const saved = JSON.parse(
      storage(host)?.getItem(`war-sheet:${host.storageKey}`) ?? 'null',
    ) as { v?: number; snapPoint?: string } | null;
    return saved?.v === 1 ? String(saved.snapPoint) : '';
  } catch {
    return '';
  }
}

export function saveScroll(host: WarBottomSheet, top: number): void {
  if (host.scrollKey) savedScroll.set(host.scrollKey, top);
}

export function restoreScroll(host: WarBottomSheet): void {
  const self = internal(host);
  const saved = savedScroll.get(host.scrollKey);
  if (host.scrollKey && self.body) self.body.scrollTop = saved ?? 0;
}

export function recordAnchor(host: WarBottomSheet, body: HTMLElement): void {
  const self = internal(host);
  const top = body.getBoundingClientRect().top;
  const element = [...host.children].find(
    (child) => !child.slot && child.getBoundingClientRect().bottom > top + 1,
  );
  self.anchor = element
    ? { element, top: element.getBoundingClientRect().top - top }
    : null;
}

export function restoreAnchor(host: WarBottomSheet): void {
  const self = internal(host);
  const body = self.body;
  const anchor = self.anchor;
  if (!host.preserveAnchor || !body || !anchor) return;
  if (!anchor.element.isConnected) {
    self.emit<WarBottomSheetActionDetail>('anchor-lost', {
      id: anchor.element.id,
    });
    recordAnchor(host, body);
    return;
  }
  const now =
    anchor.element.getBoundingClientRect().top -
    body.getBoundingClientRect().top;
  body.scrollTop += now - anchor.top;
}
