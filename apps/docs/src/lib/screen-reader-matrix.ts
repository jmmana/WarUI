import data from '../data/screen-reader-matrix.json';

export type EnvironmentKind =
  'screen-reader' | 'forced-colors' | 'reduced-motion';
export type MatrixStatus = 'pass' | 'partial' | 'fail' | 'untested';
export type StepTarget = 'pages' | 'page' | 'text' | 'status' | 'button';

export interface MatrixCombination {
  id: string;
  kind: EnvironmentKind;
  label: string;
  screenReader: string;
  browser: string;
  os: string;
}
export interface MatrixProcedure {
  id: string;
  feature: string;
  title: string;
  appliesTo: EnvironmentKind;
  steps: { action: string; target?: StepTarget; expected: string }[];
}
export interface MatrixResult {
  combination: string;
  procedure: string;
  status: Exclude<MatrixStatus, 'untested'>;
  assistiveTechnologyVersion: string;
  browserVersion: string;
  osVersion: string;
  date: string;
  viewerVersion: string;
  notes: string;
}
export interface MatrixData {
  matrixVersion: string;
  combinations: MatrixCombination[];
  features: {
    id: string;
    title: string;
    inViewer: 'yes' | 'partial' | 'no';
    assistiveImpact: boolean;
    note: string;
  }[];
  procedures: MatrixProcedure[];
  results: MatrixResult[];
}
export interface MatrixRow {
  combination: MatrixCombination;
  procedure: MatrixProcedure;
  featureTitle: string;
  status: MatrixStatus;
  result: MatrixResult | undefined;
}

export const screenReaderMatrix = data as unknown as MatrixData;

/** One row per procedure and matching environment; a pair without a result is untested. */
export function createMatrixRows(matrix: MatrixData): MatrixRow[] {
  return matrix.combinations.flatMap((combination) =>
    matrix.procedures
      .filter((procedure) => procedure.appliesTo === combination.kind)
      .map((procedure) => {
        const result = matrix.results
          .filter(
            (r) =>
              r.combination === combination.id && r.procedure === procedure.id,
          )
          .sort((a, b) => a.date.localeCompare(b.date))
          .at(-1);
        return {
          combination,
          procedure,
          featureTitle:
            matrix.features.find((f) => f.id === procedure.feature)?.title ??
            '',
          status: result?.status ?? 'untested',
          result,
        };
      }),
  );
}

export const matrixColumns = {
  screenReader: {
    label: 'Screen reader',
    read: (row: MatrixRow) => row.combination.screenReader,
  },
  browser: {
    label: 'Browser',
    read: (row: MatrixRow) => row.combination.browser,
  },
  os: { label: 'System', read: (row: MatrixRow) => row.combination.os },
  feature: {
    label: 'Feature',
    read: (row: MatrixRow) =>
      `${row.procedure.feature.slice(-3)} ${row.featureTitle}`,
  },
  status: { label: 'Status', read: (row: MatrixRow) => row.status },
} as const;

export type MatrixColumn = keyof typeof matrixColumns;

/** The rows that match every chosen filter value, sorted by one column. */
export function selectMatrixRows(
  rows: readonly MatrixRow[],
  filters: Partial<Record<MatrixColumn, string>>,
  sort: { column: MatrixColumn; descending: boolean },
): MatrixRow[] {
  const found = rows.filter((row) =>
    Object.entries(filters).every(
      ([column, value]) =>
        !value || matrixColumns[column as MatrixColumn].read(row) === value,
    ),
  );
  const { read } = matrixColumns[sort.column];
  found.sort((a, b) => read(a).localeCompare(read(b)));
  return sort.descending ? found.reverse() : found;
}
