import type {
  WarPropertyGridApi,
  createPropertyGridApi,
} from '@warlockcode/warui/components/property-grid/create-property-grid-api';
import type { WarPropertyGrid } from '@warlockcode/warui/components/property-grid/war-property-grid';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from './property-grid-example.js';

type Options = Parameters<typeof createPropertyGridApi>[1];

/** The settings every example of the API edits. */
export const settings = (): object => ({
  title: 'Save',
  width: 120,
  color: '#3366FF',
  font: { family: 'serif', size: 14 },
});

export const settingsDescriptors = {
  title: { category: 'Common' },
  width: { category: 'Layout' },
  color: { category: 'Look' },
  font: { category: 'Look' },
};

export const apiSources = (script: string) =>
  propertyGridSources(
    `const { createPropertyGridApi } = await import(\n  '@warlockcode/warui/components/property-grid/create-property-grid-api'\n);\n${script}`,
  );

/** A grid with its API and a log under it. */
export async function renderApiGrid(
  target: HTMLElement,
  options: Options = {},
  properties: Partial<WarPropertyGrid> = {},
): Promise<{
  grid: WarPropertyGrid;
  api: WarPropertyGridApi;
  log: (text: string) => void;
}> {
  const { createPropertyGridApi: create } =
    await import('@warlockcode/warui/components/property-grid/create-property-grid-api');
  const grid = await renderPropertyGrid(target, {
    toolbar: true,
    value: settings(),
    descriptors: settingsDescriptors,
    ...properties,
  });
  const api = create(grid, options);
  const show = addPanel(target, 'Log', true);
  const lines: string[] = [];
  const log = (text: string) => {
    lines.push(text);
    show(lines.slice(-12).join('\n'));
  };
  return { grid, api, log };
}
