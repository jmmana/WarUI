import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  loadDataViewWarnings,
  warningCodes,
  type WarDataViewWarning,
} from './dev-warnings.js';
import { WarDataView } from './war-data-view.js';

loadDataViewWarnings();
const console_ = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

async function mount(setup: (view: WarDataView) => void) {
  const view = document.createElement('war-data-view') as WarDataView;
  const sent: WarDataViewWarning[] = [];
  view.onWarning = (warning) => sent.push(warning);
  view.keyField = 'id';
  view.data = [{ id: 1 }, { id: 2 }];
  setup(view);
  document.body.append(view);
  await view.updateComplete;
  const redraw = async () => {
    view.requestUpdate();
    await view.updateComplete;
  };
  return { view, sent, redraw, codes: () => sent.map((one) => one.code) };
}

const presets: [string, string, (view: WarDataView) => void][] = [
  [
    'WDV-W001',
    'duplicate column field',
    (view) => (view.columns = [{ field: 'name' }, { field: 'name' }]),
  ],
  [
    'WDV-W002',
    'selection without key',
    (view) => {
      view.keyField = '';
      view.setAttribute('selection-mode', 'multiple');
    },
  ],
  ['WDV-W003', 'negative page size', (view) => (view.pageSize = -5)],
  [
    'WDV-W004',
    'misspelt property',
    (view) => Object.assign(view, { pageSzie: 10 }),
  ],
  [
    'WDV-W004',
    'misspelt attribute',
    (view) => view.setAttribute('skeleton-cont', '3'),
  ],
  ['WDV-W005', 'two key options', (view) => (view.keyFn = () => 1)],
  [
    'WDV-W006',
    'unknown suppressed code',
    (view) => (view.suppressWarnings = ['WDV-W999' as 'WDV-W001']),
  ],
];

afterEach(() => {
  document.body.replaceChildren();
  console_.mockClear();
});

describe('war-data-view configuration warnings', () => {
  it.each(presets)('%s once for %s', async (code, _name, setup) => {
    const { sent, redraw, codes } = await mount(setup);
    await redraw();
    expect(codes()).toEqual([code]);
    expect(sent[0]!.message).toContain(code);
    expect(sent[0]!.link).toMatch(new RegExp(`#${code.toLowerCase()}$`));
    expect(sent[0]!.message).toContain(sent[0]!.link);
    expect(console_).toHaveBeenCalledWith(sent[0]!.message);
  });

  it('has a preset, a cause and a fix for every code', () => {
    expect(new Set(presets.map(([code]) => code))).toEqual(
      new Set(Object.keys(warningCodes)),
    );
    for (const { cause, fix } of Object.values(warningCodes))
      expect(cause && fix).toBeTruthy();
  });

  it('says which option was meant', async () => {
    const { sent } = await mount((view) =>
      Object.assign(view, { PageSize: 3 }),
    );
    expect(sent[0]!.details).toEqual({
      name: 'PageSize',
      suggestion: 'pageSize',
    });
  });

  it('is silent for a correct view', async () => {
    const { codes } = await mount((view) => {
      view.setAttribute('selection-mode', 'multiple');
      view.setAttribute('data-kind', 'x');
      view.setAttribute('aria-label', 'List');
      view.columns = [{ field: 'id' }, { field: 'name' }];
    });
    expect(codes()).toEqual([]);
  });

  it('leaves out a suppressed code', async () => {
    const { codes } = await mount((view) => {
      view.pageSize = 0;
      view.keyFn = () => 1;
      view.suppressWarnings = ['WDV-W003'];
    });
    expect(codes()).toEqual(['WDV-W005']);
  });

  it('checks nothing with devMode off', async () => {
    const { codes } = await mount((view) => {
      view.devMode = false;
      view.pageSize = -1;
    });
    expect(codes()).toEqual([]);
    expect(console_).not.toHaveBeenCalled();
  });

  it('warns once per instance and per cause', async () => {
    const first = await mount((view) => (view.pageSize = -1));
    const second = await mount((view) => (view.pageSize = -1));
    first.view.pageSize = -2;
    await first.redraw();
    await first.redraw();
    expect(first.sent).toHaveLength(2);
    expect(second.sent).toHaveLength(1);
  });
});
