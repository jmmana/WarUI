import {
  createAiAssistant,
  createCommandKit,
  createLocalRuleProvider,
  type AssistantOptions,
  type ViewFilter,
} from '@warlockcode/warui-core';
import { createPeopleGrid } from './index.js';

export const pretty = (value: unknown): string =>
  JSON.stringify(value, null, 1);

/** People grid + command kit + local rule provider + assistant. AI is enabled here only because the demo is about it. */
export function createAiDemo(
  options: {
    readonly scopes?: ('view:write' | 'selection:write' | 'data:write')[];
    readonly assistant?: AssistantOptions<never>;
  } = {},
) {
  const grid = createPeopleGrid(500);
  let filters: readonly ViewFilter[] = [];
  const provider = createLocalRuleProvider({
    knownColumns: [
      'id',
      'name',
      'age',
      'gender',
      'company',
      'registered',
      'email',
      'phone',
      'address',
      'balance',
    ],
    referenceClock: () => new Date('2026-02-10T00:00:00Z'),
    defaultDateColumn: 'registered',
  });
  const kit = createCommandKit(grid, {
    filterBridge: {
      get: () => filters,
      set: (f) => {
        filters = f;
      },
    },
    ai: {
      enabled: true,
      provider,
      permissions: { scopes: options.scopes ?? ['view:write'] },
      dataBoundary: {
        columns: ['name', 'age', 'company', 'registered'],
        maxRows: 2,
      },
    },
  });
  const assistant = createAiAssistant(kit, grid, {
    nl: {
      referenceClock: () => new Date('2026-02-10T00:00:00Z'),
      defaultDateColumn: 'registered',
    },
    ...(options.assistant as object),
  });
  return { grid, kit, provider, assistant, getFilters: () => filters };
}
