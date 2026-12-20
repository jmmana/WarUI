import type { TemplateResult } from 'lit';
import type { CascadingNode } from './cascading-model.js';

/** `TemplateResult`, named so the generated wrappers can import it. */
export type WarCascadingSelectTemplateResult = TemplateResult;

export type CascadingDisplay = 'columns' | 'menu' | 'accordion';

export interface CascadingPage {
  offset: number;
  limit: number;
}

export type CascadingLoadResult =
  readonly unknown[] | { items: readonly unknown[]; total?: number };

export type CascadingLoader = (
  node: CascadingNode,
  signal: AbortSignal,
  page: CascadingPage,
) => Promise<CascadingLoadResult> | CascadingLoadResult;

export interface CascadingChangeDetail {
  value: unknown;
  paths: unknown[][];
  labels: string[][];
  source: 'user' | 'api' | 'clear' | 'reset';
}
