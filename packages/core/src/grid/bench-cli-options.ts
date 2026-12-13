export interface WarGridBenchCliOptions {
  readonly scenario: string;
  readonly browser: string;
  readonly iterations: number;
  readonly output?: string;
  readonly headed: boolean;
  readonly cpuThrottle: number;
}

/** Parses CLI flags for `bench run`. */
export function parseBenchCli(argv: readonly string[]): WarGridBenchCliOptions {
  const get = (flag: string) => {
    const i = argv.indexOf(flag);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  return {
    scenario: get('--scenario') ?? 'standard-10k-20',
    browser: get('--browser') ?? 'chromium',
    iterations: Number(get('--iterations') ?? 30),
    output: get('--output'),
    headed: argv.includes('--headed'),
    cpuThrottle: Number(get('--cpu-throttle') ?? 1),
  };
}

/** Metadata recorded with CLI results. */
export function benchCliMetadata(
  o: WarGridBenchCliOptions,
  browserVersion: string,
) {
  return {
    mode: o.headed ? 'headed' : 'headless',
    cpuThrottle: o.cpuThrottle,
    browser: o.browser,
    browserVersion,
    telemetry: false as const,
  };
}

/** Exit code: non-zero when a supplied budget check failed. */
export function benchCliExitCode(
  budgetResults: readonly ('pass' | 'fail' | 'waived')[] | undefined,
): number {
  return budgetResults?.includes('fail') ? 1 : 0;
}
