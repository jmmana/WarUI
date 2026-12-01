/** Viewport measurements used to turn CSS lengths into pixels. */
export interface LengthEnv {
  viewportWidth: number;
  viewportHeight: number;
  /** Pixels per rem. Defaults to 16. */
  rootFontSize?: number;
}

const SIMPLE_LENGTH =
  /^(\d+(?:\.\d+)?|\.\d+)(px|rem|em|ch|vw|vh|dvw|dvh|svw|svh|lvw|lvh|vmin|vmax|%)$/i;
const MATH_LENGTH = /^(?:calc|min|max|clamp)\([0-9a-z%+\-*/.,\s()]+\)$/i;

function balanced(text: string): boolean {
  let depth = 0;
  for (const char of text) {
    if (char === '(') depth++;
    else if (char === ')' && --depth < 0) return false;
  }
  return depth === 0;
}

/**
 * True for a non-negative CSS length or a calc/min/max/clamp expression.
 * Where `CSS.supports` exists, the browser has the final say.
 */
export function isValidLength(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  const shaped =
    text === '0' ||
    SIMPLE_LENGTH.test(text) ||
    (MATH_LENGTH.test(text) && balanced(text));
  if (!shaped) return false;
  return (
    typeof CSS === 'undefined' ||
    typeof CSS.supports !== 'function' ||
    CSS.supports('width', text)
  );
}

/**
 * Converts a simple length to pixels. Percentages, `ch` and math functions
 * need layout information and return undefined.
 */
export function parseLengthPx(
  value: string,
  env: LengthEnv,
): number | undefined {
  const text = value.trim();
  if (text === '0') return 0;
  const match = SIMPLE_LENGTH.exec(text);
  if (!match) return undefined;
  const [, amount, unit] = match;
  if (amount === undefined || unit === undefined) return undefined;
  const n = Number(amount);
  const root = env.rootFontSize ?? 16;
  switch (unit.toLowerCase()) {
    case 'px':
      return n;
    case 'rem':
    case 'em':
      return n * root;
    case 'vw':
    case 'dvw':
    case 'svw':
    case 'lvw':
      return (n * env.viewportWidth) / 100;
    case 'vh':
    case 'dvh':
    case 'svh':
    case 'lvh':
      return (n * env.viewportHeight) / 100;
    case 'vmin':
      return (n * Math.min(env.viewportWidth, env.viewportHeight)) / 100;
    case 'vmax':
      return (n * Math.max(env.viewportWidth, env.viewportHeight)) / 100;
    default:
      return undefined;
  }
}

/** Reads the visual viewport so the on-screen keyboard is taken into account. */
export function readViewport(win: Window): LengthEnv {
  return {
    viewportWidth: win.visualViewport?.width ?? win.innerWidth,
    viewportHeight: win.visualViewport?.height ?? win.innerHeight,
  };
}

export function currentViewport(): LengthEnv {
  if (typeof window === 'undefined') {
    return { viewportWidth: 1024, viewportHeight: 768 };
  }
  return readViewport(window);
}

/** Development builds are everything except NODE_ENV=production. */
export function isDevelopment(): boolean {
  const scope = globalThis as {
    process?: { env?: Record<string, string | undefined> };
  };
  return scope.process?.env?.NODE_ENV !== 'production';
}