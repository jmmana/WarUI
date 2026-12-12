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

export function cities(count: number): string[] {
  const names = ['Berlin', 'Bern', 'Bergen', 'Lisbon', 'Oslo', 'Lima', 'Kyoto'];
  return Array.from(
    { length: count },
    (_, i) => `${names[i % names.length]} ${i}`,
  );
}

export function identifiers(count: number): string[] {
  return Array.from(
    { length: count },
    (_, i) => `ID-${((i * 2654435761) % 4294967296).toString(36)}-${i}`,
  );
}

export const world = [
  {
    name: 'Europe',
    children: [
      { name: 'Germany', children: [{ name: 'Berlin' }, { name: 'Munich' }] },
      { name: 'Portugal', children: [{ name: 'Lisbon' }, { name: 'Porto' }] },
    ],
  },
  {
    name: 'Asia',
    children: [
      { name: 'Japan', children: [{ name: 'Kyoto' }, { name: 'Osaka' }] },
    ],
  },
  { name: 'Oceania', lazy: true },
];

export const permissions = [
  {
    name: 'Documents',
    children: [
      { name: 'Read' },
      { name: 'Write' },
      { name: 'Delete', disabled: true },
    ],
  },
  {
    name: 'Billing',
    children: [{ name: 'View invoices' }, { name: 'Refund' }],
  },
];

export const contacts = [
  { name: 'Ana Silva', email: 'ana@example.com' },
  { name: 'Ben Okafor', email: 'ben@example.com' },
  { name: 'Chen Wei', email: 'chen@example.com' },
];
