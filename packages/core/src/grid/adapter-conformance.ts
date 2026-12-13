export interface GridAdapterDriver {
  readonly name: string;
  mount(rows: readonly Readonly<Record<string, unknown>>[]): void;
  sort(field: string): void;
  visibleKeys(): string[];
  destroy(): void;
}

export interface GridConformanceCase {
  readonly id: string;
  readonly skip?: { reason: string; issue: string };
  readonly run: (d: GridAdapterDriver) => boolean;
}

export const gridConformanceCases: readonly GridConformanceCase[] = [
  {
    id: 'renders-all-rows',
    run: (d) => {
      d.mount([{ id: 'a' }, { id: 'b' }]);
      return d.visibleKeys().length === 2;
    },
  },
  {
    id: 'sort-ascending',
    run: (d) => {
      d.mount([{ id: 'b' }, { id: 'a' }]);
      d.sort('id');
      return d.visibleKeys().join() === 'a,b';
    },
  },
  {
    id: 'destroy-clears',
    run: (d) => {
      d.mount([{ id: 'a' }]);
      d.destroy();
      return d.visibleKeys().length === 0;
    },
  },
];

export interface GridParityReport {
  readonly adapter: string;
  readonly passed: string[];
  readonly failed: string[];
  readonly skipped: { id: string; reason: string; issue: string }[];
}

/** Runs the catalogue against a driver; every skip must carry a justification and a linked issue. */
export function gridRunConformance(
  driver: GridAdapterDriver,
  cases: readonly GridConformanceCase[] = gridConformanceCases,
): GridParityReport {
  const report: GridParityReport = {
    adapter: driver.name,
    passed: [],
    failed: [],
    skipped: [],
  };
  for (const c of cases) {
    if (c.skip) {
      if (!c.skip.reason || !c.skip.issue)
        report.failed.push(`${c.id} (skip without justification)`);
      else report.skipped.push({ id: c.id, ...c.skip });
      continue;
    }
    let ok = false;
    try {
      ok = c.run(driver);
    } catch {
      ok = false;
    }
    (ok ? report.passed : report.failed).push(c.id);
  }
  return report;
}
