/** Deterministic datasets for the WarComboBox examples (no random numbers, so runs repeat). */
export interface Sku {
  name: string;
  brand: string;
  bio: string;
}

export function skus(count: number, perBrand = 2500): Sku[] {
  return Array.from({ length: count }, (_, i) => ({
    name: `SKU ${i}`,
    brand: `Brand ${String(Math.floor(i / perBrand)).padStart(2, '0')}`,
    bio: `${'Handles the nightly build and the release notes. '.repeat(1 + (i % 4))}`,
  }));
}

export interface Ticket {
  name: string;
  kind: 'compact' | 'preview';
}

export function tickets(count: number): Ticket[] {
  return Array.from({ length: count }, (_, i) => ({
    name: `Ticket ${i}`,
    kind: i % 2 ? 'preview' : 'compact',
  }));
}

/** Rough drift: how far an estimated total is from the sum of the true heights. */
export function drift(estimated: number, actual: number): number {
  return Math.abs(estimated - actual);
}
