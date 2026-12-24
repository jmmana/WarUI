'use client';

import {
  createContext,
  createElement,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';

export interface WarUIConfigContextValue {
  size?: string;
  variant?: string;
  color?: string;
  locale?: string;
  respectReducedMotion?: boolean;
  tagPrefix?: string;
  i18n?: Readonly<Record<string, string | undefined>>;
}

export interface WarUIConfigProviderProps extends WarUIConfigContextValue {
  children?: ReactNode;
}

const WarUIConfigContext = createContext<WarUIConfigContextValue>({});

/** Reads the nearest `WarUIConfigProvider` configuration context. */
export function useWarUIConfig(): WarUIConfigContextValue {
  return useContext(WarUIConfigContext);
}

/**
 * Provides cascading WarUI defaults (`size`, `variant`, `color`, `locale`, `i18n`,
 * `respectReducedMotion`, `tagPrefix`) across React subtrees and Shadow DOM boundaries.
 */
export function WarUIConfigProvider({
  size,
  variant,
  color,
  locale,
  respectReducedMotion,
  tagPrefix,
  i18n,
  children,
}: WarUIConfigProviderProps) {
  const parent = useContext(WarUIConfigContext);
  const hostRef = useRef<
    (HTMLElement & { i18n?: Readonly<Record<string, string>> }) | null
  >(null);

  const merged = useMemo<WarUIConfigContextValue>(() => {
    const mergedI18n: Record<string, string> = {};
    if (parent.i18n) {
      for (const [k, v] of Object.entries(parent.i18n)) {
        if (typeof v === 'string') mergedI18n[k] = v;
      }
    }
    if (i18n) {
      for (const [k, v] of Object.entries(i18n)) {
        if (typeof v === 'string') mergedI18n[k] = v;
      }
    }
    return {
      size: size ?? parent.size,
      variant: variant ?? parent.variant,
      color: color ?? parent.color,
      locale: locale ?? parent.locale,
      respectReducedMotion: respectReducedMotion ?? parent.respectReducedMotion,
      tagPrefix: tagPrefix ?? parent.tagPrefix,
      i18n: Object.keys(mergedI18n).length > 0 ? mergedI18n : undefined,
    };
  }, [parent, size, variant, color, locale, respectReducedMotion, tagPrefix, i18n]);

  useLayoutEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    if (merged.i18n) {
      const clean: Record<string, string> = {};
      for (const [k, v] of Object.entries(merged.i18n)) {
        if (typeof v === 'string') clean[k] = v;
      }
      node.i18n = clean;
      node.setAttribute('i18n', JSON.stringify(clean));
    } else {
      node.removeAttribute('i18n');
    }
  }, [merged.i18n]);

  return createElement(
    WarUIConfigContext.Provider,
    { value: merged },
    createElement(
      'war-ui-config',
      {
        ref: hostRef,
        style: { display: 'contents' },
        size: merged.size,
        variant: merged.variant,
        color: merged.color,
        locale: merged.locale,
        'tag-prefix': merged.tagPrefix,
        'respect-reduced-motion':
          merged.respectReducedMotion !== undefined
            ? String(merged.respectReducedMotion)
            : undefined,
      },
      children,
    ),
  );
}
