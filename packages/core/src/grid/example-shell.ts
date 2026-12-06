export type ExampleFramework = 'html' | 'react' | 'angular' | 'vue' | 'blazor';
export type ExampleTheme = 'light' | 'dark' | 'high-contrast';
export type ExampleDensity = 'compact' | 'standard' | 'comfortable';

/** Schema-validated control values of the live example shell. */
export interface ExampleConfig {
  readonly rows: number;
  readonly columns: number;
  readonly theme: ExampleTheme;
  readonly density: ExampleDensity;
}

export interface ExampleApiRef {
  readonly name: string;
  readonly description: string;
  readonly href: string;
}

export const exampleConfigDefaults: Readonly<ExampleConfig> = Object.freeze({
  rows: 20,
  columns: 4,
  theme: 'light',
  density: 'standard',
});

export const exampleConfigSchema = Object.freeze({
  rows: Object.freeze([0, 20, 1000]),
  columns: Object.freeze({ min: 1, max: 8 }),
  theme: Object.freeze(['light', 'dark', 'high-contrast']),
  density: Object.freeze(['compact', 'standard', 'comfortable']),
});

const frameworks: readonly ExampleFramework[] = [
  'html',
  'react',
  'angular',
  'vue',
  'blazor',
];
const columnIds = [
  'id',
  'name',
  'email',
  'age',
  'company',
  'city',
  'role',
  'status',
];

/**
 * Validates untrusted values (for example from a URL). Every invalid or
 * missing value falls back to its default.
 */
export function normalizeExampleConfig(input: unknown): ExampleConfig {
  const raw =
    typeof input === 'object' && input !== null
      ? (input as Record<string, unknown>)
      : {};
  const num = (value: unknown): number =>
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : NaN;
  const rows = num(raw.rows);
  const columns = num(raw.columns);
  const theme = exampleConfigSchema.theme.includes(raw.theme as string)
    ? (raw.theme as ExampleTheme)
    : exampleConfigDefaults.theme;
  const density = exampleConfigSchema.density.includes(raw.density as string)
    ? (raw.density as ExampleDensity)
    : exampleConfigDefaults.density;
  return {
    rows: exampleConfigSchema.rows.includes(rows)
      ? rows
      : exampleConfigDefaults.rows,
    columns:
      Number.isInteger(columns) &&
      columns >= exampleConfigSchema.columns.min &&
      columns <= exampleConfigSchema.columns.max
        ? columns
        : exampleConfigDefaults.columns,
    theme,
    density,
  };
}

/** Generates source code for the exact options in use. */
export function renderSource(
  config: ExampleConfig,
  framework: ExampleFramework = 'html',
): string {
  const ids = columnIds.slice(0, config.columns);
  const cols = ids.map((id) => `{ id: '${id}', field: '${id}' }`).join(', ');
  const rows = `Array.from({ length: ${config.rows} }, (_, i) => ({ ${ids
    .map((id) => `${id}: \`${id} \${i + 1}\``)
    .join(', ')} }))`;
  const attrs = `data-war-theme="${config.theme}" data-war-density="${config.density}"`;
  switch (framework) {
    case 'react':
      return `import { WarGrid } from '@warlockcode/warui-react';\n\nconst rows = ${rows};\nconst columns = [${cols}];\n\nexport const Example = () => (\n  <div ${attrs}>\n    <WarGrid rowData={rows} columns={columns} />\n  </div>\n);`;
    case 'angular':
      return `import { Component } from '@angular/core';\nimport { WarGridComponent } from '@warlockcode/warui-angular';\n\n@Component({\n  standalone: true,\n  imports: [WarGridComponent],\n  template: '<div ${attrs}><war-grid [rowData]="rows" [columns]="columns" /></div>',\n})\nexport class ExampleComponent {\n  rows = ${rows};\n  columns = [${cols}];\n}`;
    case 'vue':
      return `<script setup lang="ts">\nconst rows = ${rows};\nconst columns = [${cols}];\n</script>\n\n<template>\n  <div ${attrs}>\n    <war-grid :rowData="rows" :columns="columns" />\n  </div>\n</template>`;
    case 'blazor':
      return `<div ${attrs}>\n  <WarGrid TItem="Row" Items="rows" Columns="columns" />\n</div>\n\n@code {\n  // ${config.rows} rows, ${config.columns} columns\n  private List<Row> rows = Enumerable.Range(1, ${config.rows}).Select(i => new Row(i)).ToList();\n}`;
    default:
      return `import { createGrid } from '@warlockcode/warui-core';\n\nconst grid = createGrid({\n  rows: ${rows},\n  columns: [${cols}],\n});\ndocument.body.setAttribute('data-war-theme', '${config.theme}');\ndocument.body.setAttribute('data-war-density', '${config.density}');`;
  }
}

/** Options referenced by the example, each with a link. */
export function apiRefs(config: ExampleConfig): readonly ExampleApiRef[] {
  const refs: ExampleApiRef[] = [
    {
      name: 'createGrid',
      description: 'Creates the headless grid instance.',
      href: '/components/grid/GRID-A01-F01/',
    },
    {
      name: 'columns',
      description: `Defines the ${config.columns} visible columns.`,
      href: '/components/grid/GRID-A01-F02/',
    },
    {
      name: 'rows',
      description: `Supplies the ${config.rows} data rows.`,
      href: '/components/grid/GRID-A01-F01/',
    },
    {
      name: 'data-war-theme',
      description: `Selects the ${config.theme} theme.`,
      href: '/components/grid/GRID-A25-F02/',
    },
    {
      name: 'data-war-density',
      description: `Selects ${config.density} density.`,
      href: '/components/grid/GRID-A25-F05/',
    },
  ];
  return refs;
}

export function expectedBehavior(config: ExampleConfig): string {
  const rows =
    config.rows === 0
      ? 'The grid shows its empty-state overlay.'
      : `The grid shows ${config.rows} rows.`;
  return `${rows} It has ${config.columns} columns in the ${config.theme} theme with ${config.density} density. The Source tab reflects these exact options.`;
}

export function describeExampleConfig(config: ExampleConfig): string {
  return `${config.rows} rows, ${config.columns} columns, ${config.theme} theme, ${config.density} density`;
}

export interface DocsExampleOptions {
  readonly exampleConfig?: unknown;
  readonly framework?: ExampleFramework;
  readonly onConfigChange?: (
    config: ExampleConfig,
    previous: ExampleConfig,
  ) => void;
}

export interface DocsExample {
  getConfig(): ExampleConfig;
  /** Merges a patch, validates it and notifies once when something changed. */
  setConfig(patch: unknown): ExampleConfig;
  /** Restores every control to its default. */
  reset(): ExampleConfig;
  setFramework(framework: ExampleFramework): void;
  getFramework(): ExampleFramework;
  getSource(): string;
  getApiRefs(): readonly ExampleApiRef[];
  getExpectedBehavior(): string;
  /** Text for a polite live region. */
  getAnnouncement(): string;
}

/** Framework-neutral state behind the standard docs example frame. */
export function createDocsExample(
  options: DocsExampleOptions = {},
): DocsExample {
  let config = normalizeExampleConfig(options.exampleConfig);
  let framework: ExampleFramework = frameworks.includes(
    options.framework as ExampleFramework,
  )
    ? (options.framework as ExampleFramework)
    : 'html';
  const apply = (next: ExampleConfig): ExampleConfig => {
    const previous = config;
    if (JSON.stringify(next) === JSON.stringify(previous)) return config;
    config = next;
    options.onConfigChange?.(config, previous);
    return config;
  };
  return {
    getConfig: () => config,
    setConfig: (patch) =>
      apply(
        normalizeExampleConfig({
          ...config,
          ...(typeof patch === 'object' && patch !== null ? patch : {}),
        }),
      ),
    reset: () => apply({ ...exampleConfigDefaults }),
    setFramework(next) {
      if (frameworks.includes(next)) framework = next;
    },
    getFramework: () => framework,
    getSource: () => renderSource(config, framework),
    getApiRefs: () => apiRefs(config),
    getExpectedBehavior: () => expectedBehavior(config),
    getAnnouncement: () => `Example updated: ${describeExampleConfig(config)}`,
  };
}
