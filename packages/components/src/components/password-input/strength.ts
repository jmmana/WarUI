export type WarPasswordInputClass = 'lower' | 'upper' | 'number' | 'symbol';

export type WarPasswordInputIssue =
  'common' | 'repeated' | 'sequence' | 'personal';

export interface WarPasswordInputEstimate {
  /** 0 (very weak) to 4 (very strong). */
  score: number;
  /** Estimated entropy in bits. */
  bits: number;
}

export type WarPasswordInputEstimator = (
  value: string,
) => WarPasswordInputEstimate;

export interface WarPasswordInputRule {
  id: 'length' | 'max' | WarPasswordInputClass | WarPasswordInputIssue;
  met: boolean;
  count?: number;
}

export interface WarPasswordInputPolicy {
  minLength: number;
  classes: readonly WarPasswordInputClass[];
  common: boolean;
  patterns: boolean;
}

export const passwordPolicies: Readonly<
  Record<'nist' | 'classic' | 'strict', WarPasswordInputPolicy>
> = {
  nist: { minLength: 8, classes: [], common: true, patterns: false },
  classic: {
    minLength: 8,
    classes: ['lower', 'upper', 'number', 'symbol'],
    common: false,
    patterns: false,
  },
  strict: {
    minLength: 14,
    classes: ['lower', 'upper', 'number', 'symbol'],
    common: true,
    patterns: true,
  },
};

const tests: Readonly<Record<WarPasswordInputClass, RegExp>> = {
  lower: /\p{Ll}/u,
  upper: /\p{Lu}/u,
  number: /\p{Nd}/u,
  symbol: /[^\p{L}\p{N}\s]/u,
};

const common = new Set(
  '123456 123456789 12345678 password qwerty 111111 12345 123123 abc123 password1 iloveyou 1234567 welcome monkey dragon letmein sunshine princess football admin'.split(
    ' ',
  ),
);

const sequences = [
  'abcdefghijklmnopqrstuvwxyz',
  '01234567890',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
];

/** Longest value that pattern analysis reads, so huge pastes stay cheap. */
const analysed = 256;

/**
 * Tests one character class of the password.
 * @exception sync-public-contract: called only by the public getter WarPasswordInput.rules, which is synchronous.
 */
export function classCheck(
  value: string,
  name: WarPasswordInputClass,
): boolean {
  return tests[name].test(value);
}

/**
 * Tests the password against the common list.
 * @exception sync-public-contract: called only by the public getter WarPasswordInput.rules, which is synchronous.
 */
export function isCommon(
  value: string,
  extra?: ReadonlySet<string> | readonly string[],
): boolean {
  const key = value.toLowerCase();
  if (common.has(key)) return true;
  if (!extra) return false;
  return extra instanceof Set
    ? extra.has(key)
    : (extra as readonly string[]).includes(key);
}

/**
 * Tests the password for repeated characters.
 * @exception sync-public-contract: called only by the public getter WarPasswordInput.rules, which is synchronous.
 */
export function hasRepeat(value: string): boolean {
  return /(.)\1{2}|(.{2,8})\2{2}/su.test(value.slice(0, analysed));
}

/**
 * Tests the password for character sequences.
 * @exception sync-public-contract: called only by the public getter WarPasswordInput.rules, which is synchronous.
 */
export function hasSequence(value: string): boolean {
  const text = value.slice(0, analysed).toLowerCase();
  for (let index = 0; index + 3 < text.length; index++) {
    const run = text.slice(index, index + 4);
    const reversed = [...run].reverse().join('');
    if (sequences.some((s) => s.includes(run) || s.includes(reversed)))
      return true;
  }
  return false;
}

/**
 * Tests the password for personal data.
 * @exception sync-public-contract: called only by the public getter WarPasswordInput.rules, which is synchronous.
 */
export function hasPersonal(value: string, data: readonly string[]): boolean {
  const text = value.toLocaleLowerCase();
  return data
    .flatMap((entry) => entry.toLocaleLowerCase().split(/[\s@._-]+/u))
    .some((token) => token.length > 2 && text.includes(token));
}

/** Dependency-free estimate from length and the character pool in use. @exception default-path */
export function estimatePassword(value: string): WarPasswordInputEstimate {
  const characters = [...value.slice(0, analysed)];
  if (!characters.length) return { score: 0, bits: 0 };
  let pool = 0;
  if (/[a-z]/.test(value)) pool += 26;
  if (/[A-Z]/.test(value)) pool += 26;
  if (/\d/.test(value)) pool += 10;
  if (/[^a-zA-Z\d]/.test(value)) pool += 33;
  const unique = new Set(characters).size;
  const effective = Math.min(characters.length, unique * 2);
  let bits = Math.round(effective * Math.log2(pool));
  if (isCommon(value)) bits = Math.min(bits, 10);
  else if (hasSequence(value) || hasRepeat(value))
    bits = Math.round(bits * 0.6);
  const score = [28, 40, 60, 80].filter((limit) => bits >= limit).length;
  return { score, bits };
}

export type WarPasswordInputTimeUnit =
  'second' | 'minute' | 'hour' | 'day' | 'year';

/** Average offline crack time at ten billion guesses per second. */
export function crackTime(bits: number): {
  value: number;
  unit: WarPasswordInputTimeUnit;
} {
  const seconds = 2 ** Math.max(0, bits - 1) / 1e10;
  const steps: readonly (readonly [WarPasswordInputTimeUnit, number])[] = [
    ['year', 31_536_000],
    ['day', 86_400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, size] of steps)
    if (seconds >= size)
      return { value: Math.min(Math.round(seconds / size), 1e9), unit };
  return { value: Math.round(seconds), unit: 'second' };
}
