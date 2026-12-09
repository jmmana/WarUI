import type { ExportResult } from '@warlockcode/warui-core';

export interface Sale {
  id: string;
  region: string;
  product: string;
  amount: number;
  margin: number;
  when: Date;
}

export const sales: Sale[] = [
  {
    id: '1',
    region: 'North',
    product: 'Alpha',
    amount: 1234.5,
    margin: -0.05,
    when: new Date('2024-12-31T23:30:00Z'),
  },
  {
    id: '2',
    region: 'North',
    product: 'Beta',
    amount: 980,
    margin: 0.21,
    when: new Date('2024-03-10T07:00:00Z'),
  },
  {
    id: '3',
    region: 'South',
    product: 'Alpha',
    amount: 410.25,
    margin: 0.18,
    when: new Date('2024-06-01T12:00:00Z'),
  },
  {
    id: '4',
    region: 'South',
    product: 'Beta',
    amount: 87.75,
    margin: -0.12,
    when: new Date('2024-09-15T00:00:00Z'),
  },
];

/** A live region the demos write their results into. */
export function logPanel(doc: Document, label: string): HTMLElement {
  const panel = doc.createElement('pre');
  panel.setAttribute('role', 'log');
  panel.setAttribute('aria-live', 'polite');
  panel.setAttribute('aria-label', label);
  return panel;
}

export function describe(result: ExportResult): string {
  return `${result.fileName} ${result.mimeType} rows=${result.rowCount} size=${result.blob?.size ?? result.text?.length ?? 0} warnings=${result.warnings.map((w) => w.code).join(',') || 'none'}`;
}
