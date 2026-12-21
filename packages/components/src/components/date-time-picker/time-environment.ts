// ---- F15 / F16 / F17 / F18 -------------------------------------------------------------

let idCounter = 0;

/** Stable ids: a seeded counter gives the same ids on the server and the client. */
export function createTimeIdGenerator(seed = 'war-time'): () => string {
  let n = 0;
  return () => `${seed}-${(n += 1)}`;
}

/** Creates the next unique element id from a global counter. */
export function createGlobalId(): string {
  return `war-time-${(idCounter += 1)}`;
}

/** Tells whether there is no document, as on the server. */
export const isTimeServer = (): boolean => typeof document === 'undefined';

/** Formats minutes of the day in UTC so the server and the client match. */
export function formatDeterministic(
  minutes: number,
  o: { locale: string; hourCycle: 'h12' | 'h23'; timeZone?: string },
): string {
  return new Intl.DateTimeFormat(o.locale, {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: o.hourCycle,
    timeZone: 'UTC',
  }).format(Date.UTC(2024, 0, 1, 0, minutes));
}

/** Describes the host, positioning strategy and mounted state of the popup portal. */
export function resolvePortal(
  portal: 'inline' | 'body' | { id: string },
  strategy: 'fixed' | 'absolute' = 'fixed',
  ssr = false,
): { host: string; strategy: string; mounted: boolean } {
  return {
    host: typeof portal === 'string' ? portal : `#${portal.id}`,
    strategy,
    mounted: !ssr,
  };
}

export const timePickerParts = [
  'input',
  'popup',
  'cell',
  'column',
  'segment',
  'footer',
] as const;

/** Returns no parts when unstyled, otherwise every part. */
export function getUnstyledParts(unstyled: boolean): readonly string[] {
  return unstyled ? [] : timePickerParts;
}


// ---- F20 / F21 -------------------------------------------------------------------------------

export interface EnvironmentSupport {
  intl: boolean;
  pointerEvents: boolean;
  customElements: boolean;
  popover: boolean;
  visualViewport: boolean;
  fallbacks: string[];
}

/** Returns which browser features the given global object supports. */
export function getEnvironmentSupport(
  g: Record<string, unknown> = globalThis,
): EnvironmentSupport {
  const doc = g.document as
    { createElement?: (t: string) => Record<string, unknown> } | undefined;
  const support = {
    intl:
      typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function',
    pointerEvents: 'PointerEvent' in g,
    customElements: 'customElements' in g,
    popover:
      !!doc?.createElement && 'popover' in (doc.createElement('div') ?? {}),
    visualViewport: 'visualViewport' in g,
  };
  const fallbacks = [
    !support.popover && 'fixed-position popup',
    !support.pointerEvents && 'mouse and touch events',
    !support.visualViewport && 'no keyboard repositioning',
  ].filter(Boolean) as string[];
  return { ...support, fallbacks };
}

export const timePackageExports: Readonly<
  Record<string, { sideEffects: boolean; peer: string | undefined }>
> = {
  '.': { sideEffects: false, peer: undefined },
  './core': { sideEffects: false, peer: undefined },
  './element': { sideEffects: true, peer: undefined },
  './react': { sideEffects: false, peer: 'react' },
  './vue': { sideEffects: false, peer: 'vue' },
  './angular': { sideEffects: false, peer: '@angular/core' },
  './svelte': { sideEffects: false, peer: 'svelte' },
  './seconds': { sideEffects: false, peer: undefined },
  './meridiem': { sideEffects: false, peer: undefined },
};
