/** Exact paging arithmetic for totals beyond 2^53. */
export type BigNumeric = bigint | string | number;

/** Parses a bigint or a decimal string; throws on anything else. */
export function toBig(value: BigNumeric): bigint {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number') {
    if (!Number.isSafeInteger(value))
      throw new RangeError('Use a bigint or a string beyond 2^53.');
    return BigInt(value);
  }
  if (!/^-?\d+$/.test(value.trim()))
    throw new SyntaxError(`"${value}" is not a decimal integer.`);
  return BigInt(value.trim());
}

export interface BigRange {
  page: bigint;
  pageSize: bigint;
  pageCount: bigint;
  totalItems: bigint;
  /** First and last item on the page, 1-based; 0n when empty. */
  from: bigint;
  to: bigint;
}

export function bigPageCount(total: bigint, pageSize: bigint): bigint {
  if (total <= 0n || pageSize < 1n) return 0n;
  return (total + pageSize - 1n) / pageSize;
}

export function clampBig(page: bigint, count: bigint): bigint {
  if (count < 1n || page < 1n) return 1n;
  return page > count ? count : page;
}

export function bigRange(
  pageValue: BigNumeric,
  pageSizeValue: BigNumeric,
  totalValue: BigNumeric,
): BigRange {
  const totalItems = toBig(totalValue);
  const pageSize = toBig(pageSizeValue) < 1n ? 1n : toBig(pageSizeValue);
  const pageCount = bigPageCount(totalItems, pageSize);
  const page = clampBig(toBig(pageValue), pageCount);
  if (pageCount === 0n)
    return { page, pageSize, pageCount, totalItems, from: 0n, to: 0n };
  const from = (page - 1n) * pageSize + 1n;
  const end = page * pageSize;
  return {
    page,
    pageSize,
    pageCount,
    totalItems,
    from,
    to: end > totalItems ? totalItems : end,
  };
}

/** Page numbers to show (`null` is an ellipsis), computed with bigint. */
export function bigPageItems(
  page: bigint,
  count: bigint,
  siblings = 1n,
): (bigint | null)[] {
  if (count < 1n) return [];
  const out: (bigint | null)[] = [];
  const low = page - siblings > 2n ? page - siblings : 2n;
  const high = page + siblings < count - 1n ? page + siblings : count - 1n;
  out.push(1n);
  if (low > 2n) out.push(null);
  for (let n = low; n <= high; n++) out.push(n);
  if (high < count - 1n) out.push(null);
  if (count > 1n) out.push(count);
  return out;
}

/** Warns when a number cannot hold the value exactly. */
export function precisionWarning(value: BigNumeric): string | undefined {
  const big = typeof value === 'number' ? undefined : toBig(value);
  if (
    big !== undefined &&
    (big > BigInt(Number.MAX_SAFE_INTEGER) ||
      big < -BigInt(Number.MAX_SAFE_INTEGER))
  )
    return `${big} exceeds 2^53; number mode would round it to ${Number(big)}.`;
  return undefined;
}
