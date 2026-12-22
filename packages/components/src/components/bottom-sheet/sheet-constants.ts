import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import type { WarBottomSheetAction } from './sheet-types.js';

export const BACKDROPS = ['dim', 'blur', 'transparent', 'none'] as const;

export const VARIANTS = ['default', 'floating', 'glass', 'flush'] as const;

export const RADII = ['', 'none', 'sm', 'md', 'lg', 'xl'] as const;

export const PRESETS: Record<
  string,
  {
    snapPoints: string;
    actions: WarBottomSheetAction[];
    closeButton: boolean;
  }
> = {
  confirm: {
    snapPoints: 'content',
    actions: [
      { id: 'cancel', label: 'Cancel' },
      { id: 'confirm', label: 'Confirm', primary: true },
    ],
    closeButton: false,
  },
  menu: { snapPoints: 'content', actions: [], closeButton: false },
  details: { snapPoints: 'half:50%,full:92%', actions: [], closeButton: true },
};

export const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';

/** Booleans that default to `true` and are switched off with `="false"`. */
export const onByDefault = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

export const locks = new WeakMap<Document, { count: number; undo: () => void }>();

export const catalog = new Messages();

/** Reference-counted page scroll lock that keeps the layout width and position. */
export function lockPage(doc: Document): () => void {
  let lock = locks.get(doc);
  if (!lock) {
    const root = doc.documentElement;
    const view = doc.defaultView;
    const gap = view ? view.innerWidth - root.clientWidth : 0;
    const padding = root.style.paddingInlineEnd;
    const x = view?.scrollX ?? 0;
    const y = view?.scrollY ?? 0;
    const release = lockScroll(doc);
    if (gap > 0) root.style.paddingInlineEnd = `${gap}px`;
    lock = {
      count: 0,
      undo: () => {
        release();
        root.style.paddingInlineEnd = padding;
        if (view && (view.scrollX !== x || view.scrollY !== y))
          view.scrollTo?.(x, y);
      },
    };
    locks.set(doc, lock);
  }
  const held = lock;
  held.count += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--held.count > 0) return;
    held.undo();
    locks.delete(doc);
  };
}

/** Executes luminance. */
export function luminance(color: string): number | null {
  const parts = color.match(/[\d.]+/g);
  if (!color.startsWith('rgb') || !parts || parts.length < 3) return null;
  if (parts.length > 3 && Number(parts[3]) === 0) return null;
  const [r, g, b] = parts.slice(0, 3).map((part) => {
    const c = Number(part) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export const scoped = new Map<string, CustomElementConstructor>();
