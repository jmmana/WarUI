import { VERSION } from '../version.js';
import type { BenchRunResult, BenchRunner } from './bench-runner.js';
import { GridConfigError } from './create-grid.js';
import { benchHarnessVersion, type EnvironmentInfo } from './environment.js';
import { summarize, type SampleSummary } from './sample-stats.js';

export const resultSchemaVersion = 1;

/** Everything needed to run the same configuration again. */
export interface BenchManifest {
  readonly scenarioId: string;
  readonly iterations: number;
  /** Seeds of the generated data, by name. */
  readonly seeds: Readonly<Record<string, number>>;
  readonly harnessVersion: string;
  readonly gridVersion: string;
}

export interface BenchExport {
  readonly resultSchemaVersion: typeof resultSchemaVersion;
  readonly manifest: BenchManifest;
  /** Covers the manifest. It detects edits and mistakes; it is not a signature. */
  readonly manifestHash: string;
  readonly environment: EnvironmentInfo;
  /** Raw samples, not only the summary. */
  readonly samples: readonly {
    readonly durationMs: number;
    readonly status: 'ok' | 'error';
  }[];
  readonly summary: SampleSummary;
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object')
    return `{${Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`)
      .join(',')}}`;
  return JSON.stringify(value);
}

/** 64-bit FNV-1a of the manifest with sorted keys. */
export function manifestHash(manifest: BenchManifest): string {
  let hash = 0xcbf29ce484222325n;
  for (const byte of new TextEncoder().encode(canonical(manifest)))
    hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
  return hash.toString(16).padStart(16, '0');
}

/** Builds the JSON document of a run. Nothing is uploaded; save it yourself. */
export function exportBenchResult(
  result: BenchRunResult,
  seeds: Readonly<Record<string, number>> = {},
): BenchExport {
  const manifest: BenchManifest = {
    scenarioId: result.scenarioId,
    iterations: result.requested,
    seeds,
    harnessVersion: benchHarnessVersion,
    gridVersion: VERSION,
  };
  const samples = result.iterations.map(({ durationMs, status }) => ({
    durationMs,
    status,
  }));
  return {
    resultSchemaVersion,
    manifest,
    manifestHash: manifestHash(manifest),
    environment: result.environment,
    samples,
    summary: summarize(samples),
  };
}

const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

function check(ok: boolean, path: string, expected: string): void {
  if (!ok) throw new GridConfigError(path, expected);
}

/** Reads an exported document; throws a `GridConfigError` naming the problem. */
export function importBenchResult(text: string): BenchExport {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new GridConfigError('result', 'is not valid JSON');
  }
  check(record(data), 'result', 'expected an object');
  const file = data as Record<string, unknown>;
  check(
    file.resultSchemaVersion === resultSchemaVersion,
    'resultSchemaVersion',
    `version ${String(file.resultSchemaVersion)} is not supported; expected ${resultSchemaVersion}`,
  );
  check(record(file.manifest), 'manifest', 'expected an object');
  const manifest = file.manifest as Record<string, unknown>;
  for (const key of ['scenarioId', 'harnessVersion', 'gridVersion'])
    check(
      typeof manifest[key] === 'string',
      `manifest.${key}`,
      'expected text',
    );
  check(
    Number.isInteger(manifest.iterations) && Number(manifest.iterations) > 0,
    'manifest.iterations',
    'expected a positive integer',
  );
  check(record(manifest.seeds), 'manifest.seeds', 'expected an object');
  check(
    file.manifestHash === manifestHash(manifest as unknown as BenchManifest),
    'manifestHash',
    'does not match the manifest',
  );
  check(record(file.environment), 'environment', 'expected an object');
  check(Array.isArray(file.samples), 'samples', 'expected a list');
  (file.samples as unknown[]).forEach((sample, index) =>
    check(
      record(sample) &&
        Number.isFinite(sample.durationMs) &&
        (sample.status === 'ok' || sample.status === 'error'),
      `samples[${index}]`,
      'expected durationMs and status',
    ),
  );
  const result = file as unknown as BenchExport;
  // The summary is derived, so it is never trusted from the file.
  return { ...result, summary: summarize(result.samples) };
}

/** Runs the scenario of a manifest again with the same iteration count. */
export function rerunFromManifest(
  runner: BenchRunner,
  manifest: BenchManifest,
): Promise<BenchRunResult> {
  return runner.run(manifest.scenarioId, { iterations: manifest.iterations });
}
