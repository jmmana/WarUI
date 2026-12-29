import type { SourceFile } from './source-files.js';

export const frameworks = {
  html: 'HTML',
  react: 'React',
  angular: 'Angular',
  vue: 'Vue',
  blazor: 'Blazor',
} as const;

export type Framework = keyof typeof frameworks;

export type Control = { name: string; label: string } & (
  | { type: 'text'; default: string }
  | { type: 'checkbox'; default: boolean }
  | { type: 'number'; default: number; min?: number; max?: number }
  | {
      type: 'select';
      default: string;
      options: readonly { value: string; label: string }[];
    }
);

export interface OpenCriterion {
  /** 1-based position of the criterion in the feature's issue list. */
  index: number;
  reason: string;
}

export interface Example {
  featureId: string;
  /** Acceptance criteria this example does not meet yet. Any entry keeps the feature out of the progress counter. */
  openCriteria?: readonly OpenCriterion[];
  title: string;
  description: string;
  expectedBehavior: string;
  status?: 'planned' | 'experimental' | 'stable';
  element?: string;
  api?: readonly {
    kind: string;
    name: string;
    type?: string;
    description: string;
  }[];
  controls: readonly Control[];
  /** Trusted markup written into the page for readers with scripts off. */
  staticHtml?: string;
  /** One string per framework, or a list of named files (contract v2). */
  sources: Readonly<Record<Framework, string | readonly SourceFile[]>>;
  /** Files every framework uses, shown after its own. */
  sharedSources?: readonly SourceFile[];
  /** Contract v2 (optional): several files per framework. Falls back to `sources` as one file. */
  files?: Partial<Record<Framework, readonly { name: string; code: string }[]>>;
  /** The sources for other control values; the page shows them as the controls change. */
  sourcesFor?(
    values: Readonly<Record<string, string | boolean | number>>,
  ): Readonly<Record<Framework, string>>;
  render(
    target: HTMLElement,
    values: Readonly<Record<string, string | boolean | number>>,
  ): void | Promise<void>;
}

const modules = import.meta.glob<{ default: Example }>('../examples/*/*.ts', {
  eager: true,
});

export const examples = Object.entries(modules)
  .map(([path, { default: example }]) => {
    const component = path.split('/').at(-2);
    if (!component) throw new Error(`Missing component folder: ${path}`);
    return {
      ...example,
      component,
      /** Module key relative to src/lib, used by pages to lazy-load only this example on the client. */
      module: path,
      path: `${import.meta.env.BASE_URL.replace(/\/$/, '')}/components/${component}/${example.featureId}/`,
    };
  })
  .sort((a, b) => a.title.localeCompare(b.title));
