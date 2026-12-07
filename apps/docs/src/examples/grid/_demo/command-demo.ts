import { createCommandKit, type CommandKit, type CommandKitOptions } from '@warlockcode/warui-core';
import { createPeopleGrid } from './index.js';

export type DemoKit = CommandKit<ReturnType<typeof createPeopleGrid> extends { getVisibleRows(): readonly (infer R)[] } ? R & object : object>;

/** People grid plus a command kit. `name` is editable; every other option is the feature's own. */
export function createCommandDemo(options: CommandKitOptions = {}) {
  const grid = createPeopleGrid(500);
  const kit = createCommandKit(grid, options);
  return { grid, kit };
}

export const pretty = (value: unknown): string => JSON.stringify(value, null, 1);
