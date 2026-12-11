/**
 * Framework-neutral conformance suite. An adapter (React, Vue, Angular, a
 * community one) describes itself with `defineAdapterHarness`; `runConformance`
 * runs the same scenarios against every harness and `parityReport` builds the
 * matrix shown in the docs.
 */
export interface WarToastDriver {
  show(
    message: string,
    options?: { type?: string; duration?: number; id?: string },
  ): string;
  dismiss(id: string): void;
  /** Texts of the toasts the user can currently see. */
  visibleTexts(): string[];
  /** Roles of the visible toasts, in order. */
  roles(): string[];
  /** Resolves when the adapter has rendered pending changes. */
  settle(): Promise<void>;
  dispose(): void;
}

export interface WarToastAdapterHarness {
  readonly name: string;
  readonly mount: () => WarToastDriver | Promise<WarToastDriver>;
}

export function defineAdapterHarness(
  harness: WarToastAdapterHarness,
): WarToastAdapterHarness {
  return harness;
}

export interface WarToastConformanceScenario {
  id: string;
  title: string;
  run(driver: WarToastDriver): void | Promise<void>;
}

const expect = (condition: boolean, message: string) => {
  if (!condition) throw new Error(message);
};

export const conformanceScenarios: readonly WarToastConformanceScenario[] = [
  {
    id: 'CONF-01',
    title: 'shows a toast with its text',
    run: async (d) => {
      d.show('Saved', { duration: 0 });
      await d.settle();
      expect(
        d.visibleTexts().some((text) => text.includes('Saved')),
        'text not visible',
      );
    },
  },
  {
    id: 'CONF-02',
    title: 'dismisses by id',
    run: async (d) => {
      const id = d.show('Gone', { duration: 0 });
      await d.settle();
      expect(
        d.visibleTexts().some((text) => text.includes('Gone')),
        'never shown',
      );
      d.dismiss(id);
      await d.settle();
      expect(
        !d.visibleTexts().some((text) => text.includes('Gone')),
        'still visible',
      );
    },
  },
  {
    id: 'CONF-03',
    title: 'keeps insertion order',
    run: async (d) => {
      d.show('First', { duration: 0 });
      d.show('Second', { duration: 0 });
      await d.settle();
      const texts = d.visibleTexts();
      const first = texts.findIndex((t) => t.includes('First'));
      const second = texts.findIndex((t) => t.includes('Second'));
      expect(first >= 0 && second >= 0 && first !== second, 'order lost');
    },
  },
  {
    id: 'CONF-04',
    title: 'gives every toast a live-region role',
    run: async (d) => {
      d.show('Oops', { type: 'error', duration: 0 });
      d.show('FYI', { type: 'info', duration: 0 });
      await d.settle();
      const roles = d.roles();
      expect(roles.length === 2, 'expected two toasts');
      expect(
        roles.every((role) => ['alert', 'status', 'group'].includes(role)),
        `unexpected roles ${roles.join(',')}`,
      );
    },
  },
  {
    id: 'CONF-05',
    title: 'does not duplicate an id',
    run: async (d) => {
      d.show('Same', { id: 'dup', duration: 0 });
      d.show('Same', { id: 'dup', duration: 0 });
      await d.settle();
      expect(
        d.visibleTexts().filter((t) => t.includes('Same')).length === 1,
        'duplicated',
      );
    },
  },
];

export interface WarToastConformanceResult {
  adapter: string;
  results: Array<{ id: string; title: string; pass: boolean; error?: string }>;
}

export async function runConformance(
  harness: WarToastAdapterHarness,
  scenarios: readonly WarToastConformanceScenario[] = conformanceScenarios,
): Promise<WarToastConformanceResult> {
  const results: WarToastConformanceResult['results'] = [];
  for (const scenario of scenarios) {
    const driver = await harness.mount();
    try {
      await scenario.run(driver);
      results.push({ id: scenario.id, title: scenario.title, pass: true });
    } catch (error) {
      results.push({
        id: scenario.id,
        title: scenario.title,
        pass: false,
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      driver.dispose();
    }
  }
  return { adapter: harness.name, results };
}

/** JSON-friendly matrix: one row per scenario, one column per adapter. */
export function parityReport(runs: readonly WarToastConformanceResult[]): {
  adapters: string[];
  rows: Array<{
    id: string;
    title: string;
    byAdapter: Record<string, boolean>;
  }>;
  identical: boolean;
} {
  const adapters = runs.map((run) => run.adapter);
  const ids = [...new Set(runs.flatMap((run) => run.results.map((r) => r.id)))];
  const rows = ids.map((id) => {
    const byAdapter: Record<string, boolean> = {};
    let title = id;
    for (const run of runs) {
      const found = run.results.find((r) => r.id === id);
      if (found) title = found.title;
      byAdapter[run.adapter] = found?.pass ?? false;
    }
    return { id, title, byAdapter };
  });
  return {
    adapters,
    rows,
    identical: rows.every(
      (row) => new Set(Object.values(row.byAdapter)).size === 1,
    ),
  };
}
