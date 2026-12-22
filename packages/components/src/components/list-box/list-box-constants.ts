import { Messages } from '@warlockcode/warui-core/i18n/catalog';

export const catalog = new Messages();

export const sizeTargets = new Map<Element, () => void>();

export const listConverter = {
  fromAttribute: (raw: string | null): string[] =>
    raw
      ? raw
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean)
      : [],
};

/** Module state shared by the list box behavior classes. */
export const shared: { sizeObserver: ResizeObserver | undefined; clipboard: string; dragSource: object | null } = { sizeObserver: undefined, clipboard: '', dragSource: null };
