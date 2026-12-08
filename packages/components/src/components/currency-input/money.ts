/** Currency facts and exact money arithmetic on integer minor units. */

export interface WarCurrencyInputDefinition {
  symbol: string;
  decimals: number;
  name?: string;
}

export type WarCurrencyInputDefinitions = Readonly<
  Record<string, WarCurrencyInputDefinition>
>;

export interface WarCurrencyInputMoney {
  amount: string;
  currency: string;
}

export type WarCurrencyInputRounding =
  'round' | 'floor' | 'ceil' | 'trunc' | 'half-even';

export function minorDigits(
  currency: string,
  custom?: WarCurrencyInputDefinitions,
): number {
  const own = custom?.[currency];
  if (own) return own.decimals;
  try {
    return (
      new Intl.NumberFormat('en', {
        style: 'currency',
        currency,
      }).resolvedOptions().maximumFractionDigits ?? 2
    );
  } catch {
    return 2;
  }
}

/** Reads a plain decimal such as `-12.305` into minor units, exactly. */
export function toMinor(
  amount: string | number,
  digits: number,
  mode: WarCurrencyInputRounding = 'round',
): bigint {
  const match = /^([+-])?(\d*)(?:\.(\d*))?$/.exec(String(amount).trim());
  if (!match || !(match[2] || match[3])) throw new Error('Not a decimal');
  const [, sign, whole = '', fraction = ''] = match;
  let units = BigInt(
    (whole || '0') + fraction.slice(0, digits).padEnd(digits, '0'),
  );
  const rest = fraction.slice(digits);
  if (/[1-9]/.test(rest)) {
    const half = rest[0]! > '5' || /^5\d*[1-9]/.test(rest);
    const tie = /^50*$/.test(rest);
    const negative = sign === '-';
    const up =
      mode === 'floor'
        ? negative
        : mode === 'ceil'
          ? !negative
          : mode === 'trunc'
            ? false
            : half || (tie && (mode === 'round' || units % 2n === 1n));
    if (up) units += 1n;
  }
  return sign === '-' ? -units : units;
}

export function fromMinor(units: bigint, digits: number): string {
  const negative = units < 0n;
  const text = String(negative ? -units : units).padStart(digits + 1, '0');
  const whole = text.slice(0, text.length - digits);
  return `${negative ? '-' : ''}${whole}${digits ? `.${text.slice(-digits)}` : ''}`;
}

/** Splits by ratios without losing a minor unit; the first parts take the rest. */
export function allocateMoney(
  amount: string | number,
  ratios: number | readonly number[],
  digits = 2,
): string[] {
  const weights = (
    typeof ratios === 'number' ? Array<number>(ratios).fill(1) : ratios
  ).map((n) => BigInt(n));
  const sum = weights.reduce((a, b) => a + b, 0n);
  if (!sum) return [];
  const total = toMinor(amount, digits);
  const parts = weights.map((w) => (total * w) / sum);
  let left = total - parts.reduce((a, b) => a + b, 0n);
  const step = left < 0n ? -1n : 1n;
  for (let i = 0; left !== 0n; i = (i + 1) % parts.length) {
    if (!weights[i]) continue;
    parts[i] = parts[i]! + step;
    left -= step;
  }
  return parts.map((p) => fromMinor(p, digits));
}

/** Adds decimals exactly, so 0.1 plus 0.2 is 0.3. */
export function addMoney(
  first: string | number,
  second: string | number,
  digits = 2,
): string {
  return fromMinor(toMinor(first, digits) + toMinor(second, digits), digits);
}
