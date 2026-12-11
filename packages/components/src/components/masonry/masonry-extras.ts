/** Motion presets, spring easing, token migration and script detection. */

export interface WarMasonryPreset {
  duration: number;
  easing: string;
  stagger?: number;
  enterAnimation?: 'none' | 'fade' | 'scale';
}

const presets = new Map<string, WarMasonryPreset>([
  [
    'gentle',
    {
      duration: 450,
      easing: 'cubic-bezier(0.2, 0, 0, 1)',
      stagger: 20,
      enterAnimation: 'fade',
    },
  ],
  [
    'snappy',
    {
      duration: 160,
      easing: 'cubic-bezier(0.3, 0, 0.1, 1)',
      stagger: 0,
      enterAnimation: 'fade',
    },
  ],
  [
    'playful',
    {
      duration: 380,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      stagger: 30,
      enterAnimation: 'scale',
    },
  ],
  ['none', { duration: 0, easing: 'linear', enterAnimation: 'none' }],
]);

/** Adds or replaces a named preset for every masonry. */
export function registerMasonryPreset(
  name: string,
  preset: WarMasonryPreset,
): void {
  presets.set(name, preset);
}

export function getMasonryPreset(name: string): WarMasonryPreset | undefined {
  return presets.get(name);
}

export function masonryPresetNames(): string[] {
  return [...presets.keys()];
}

export interface WarMasonrySpring {
  stiffness: number;
  damping: number;
  mass: number;
}

/**
 * Samples a damped spring from 0 to 1 and returns a CSS `linear()` easing with
 * the time the spring needs to settle.
 */
export function springEasing(
  { stiffness, damping, mass }: WarMasonrySpring,
  samples = 24,
): { easing: string; duration: number } {
  const m = Math.max(0.01, mass);
  const omega = Math.sqrt(Math.max(0.01, stiffness) / m);
  const zeta =
    Math.max(0, damping) / (2 * Math.sqrt(Math.max(0.01, stiffness) * m));
  const at = (t: number): number => {
    if (zeta < 1) {
      const wd = omega * Math.sqrt(1 - zeta * zeta);
      return (
        1 -
        Math.exp(-zeta * omega * t) *
          (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t))
      );
    }
    return 1 - Math.exp(-omega * t) * (1 + omega * t);
  };
  let settle = 0.05;
  while (settle < 10 && Math.abs(1 - at(settle)) > 0.002) settle += 0.02;
  const points = Array.from({ length: samples + 1 }, (_, i) =>
    Number(at((settle * i) / samples).toFixed(4)),
  );
  points[samples] = 1;
  return {
    easing: `linear(${points.join(', ')})`,
    duration: Math.round(settle * 1000),
  };
}

export interface WarMasonryTokenMigration {
  tokens: Record<string, string>;
  renamed: Record<string, string>;
  unknown: string[];
}

const legacyTokens: Record<string, string> = {
  '--msnry-bg': '--war-masonry-item-bg',
  '--msnry-border': '--war-masonry-item-border',
  '--msnry-radius': '--war-masonry-item-radius',
  '--msnry-shadow': '--war-masonry-item-shadow',
  '--msnry-padding': '--war-masonry-item-padding',
  '--msnry-duration': '--war-masonry-duration',
  '--msnry-easing': '--war-masonry-easing',
  '--msnry-focus': '--war-masonry-focus',
};

/** Renames tokens from earlier versions and lists the ones it does not know. */
export function migrateMasonryTokens(
  old: Record<string, string>,
): WarMasonryTokenMigration {
  const tokens: Record<string, string> = {};
  const renamed: Record<string, string> = {};
  const unknown: string[] = [];
  for (const [name, value] of Object.entries(old)) {
    const next = legacyTokens[name];
    if (next) {
      tokens[next] = value;
      renamed[name] = next;
    } else if (name.startsWith('--war-masonry-')) tokens[name] = value;
    else unknown.push(name);
  }
  return { tokens, renamed, unknown };
}

const scripts: [string, RegExp][] = [
  ['ar', /[؀-ۿ]/],
  ['he', /[֐-׿]/],
  ['ja', /[぀-ヿ]/],
  ['ko', /[가-힯]/],
  ['zh', /[一-鿿]/],
  ['th', /[฀-๿]/],
  ['hi', /[ऀ-ॿ]/],
  ['ru', /[Ѐ-ӿ]/],
  ['el', /[Ͱ-Ͽ]/],
];

/** Guesses a language tag from the script of a text; `undefined` for Latin. */
export function detectScriptLanguage(text: string): string | undefined {
  return scripts.find(([, pattern]) => pattern.test(text))?.[0];
}

/** Whether a language is written from right to left. */
export function isRtlLanguage(language: string | undefined): boolean {
  return ['ar', 'he', 'fa', 'ur', 'ps', 'yi'].includes(
    (language ?? '').toLowerCase().split('-')[0] ?? '',
  );
}

/** CSS that gives a single readable column before the element is defined. */
export const masonryFallbackCss =
  'war-masonry:not(:defined) { display: block; } war-masonry:not(:defined) > * { display: block; margin-block-end: 1rem; }';

export interface WarMasonryBox {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Pairs of boxes that overlap; an empty list means a valid layout. */
export function findOverlaps(
  boxes: readonly WarMasonryBox[],
): [string, string][] {
  const out: [string, string][] = [];
  boxes.forEach((a, i) => {
    for (const b of boxes.slice(i + 1))
      if (
        a.x < b.x + b.width &&
        b.x < a.x + a.width &&
        a.y < b.y + b.height &&
        b.y < a.y + a.height
      )
        out.push([a.key, b.key]);
  });
  return out;
}

/** Difference between the tallest and shortest column. */
export function columnSpread(lengths: readonly number[]): number {
  return lengths.length ? Math.max(...lengths) - Math.min(...lengths) : 0;
}
