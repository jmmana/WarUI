import type {
  WarPropertyGridApi,
  WarPropertyGridApiOptions,
} from '@warlockcode/warui/components/property-grid/create-property-grid-api';
import type { WarPropertyGrid } from '@warlockcode/warui/components/property-grid/war-property-grid';
import { apiSources } from './property-grid-api-example.js';
import {
  addButton,
  addPanel,
  renderPropertyGrid,
} from './property-grid-example.js';
import type { Control } from './examples.js';

export { addButton, addPanel };
export { check, choice } from './element-example.js';

/** Text control. */
export const field = (name: string, label: string, value: string): Control => ({
  name,
  label,
  type: 'text',
  default: value,
});

/** Number control. */
export const amount = (
  name: string,
  label: string,
  value: number,
): Control => ({
  name,
  label,
  type: 'number',
  default: value,
});

export const validationSources = (script: string) =>
  apiSources(`const api = createPropertyGridApi(grid, ${script});`);

export interface Setup {
  readonly value: object;
  readonly descriptors: Record<string, object>;
  readonly options?: WarPropertyGridApiOptions;
}

/** A grid with its rules, and a log of what they say under it. */
export async function renderValidationGrid(
  target: HTMLElement,
  { value, descriptors, options = {} }: Setup,
): Promise<{
  grid: WarPropertyGrid;
  api: WarPropertyGridApi;
  log: (text: string) => void;
}> {
  const { createPropertyGridApi } =
    await import('@warlockcode/warui/components/property-grid/create-property-grid-api');
  const grid = await renderPropertyGrid(target, {
    value,
    descriptors,
  } as Partial<WarPropertyGrid>);
  const api = createPropertyGridApi(grid, { validation: {}, ...options });
  grid.requestUpdate();
  const show = addPanel(target, 'Log', true);
  const lines: string[] = [];
  const log = (text: string) => {
    lines.push(text);
    show(lines.slice(-10).join('\n'));
  };
  return { grid, api, log };
}
