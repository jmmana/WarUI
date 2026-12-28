import { afterEach, expect, test, vi } from 'vitest';
import './exports.js';
import { WarDataView } from './war-data-view.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

/** A list with the first row selected, on a system of the given name. */
async function make(platform: string): Promise<WarDataView> {
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform);
  const element = document.createElement('war-data-view') as unknown as WarDataView;
  element.keyField = 'id';
  element.selectionMode = 'multiple';
  element.data = [{ id: 1 }, { id: 2 }];
  document.body.append(element);
  await element.updateComplete;
  element.applySelection(1);
  return element;
}

test.each([
  ['MacIntel', { ctrlKey: true }, [2]],
  ['MacIntel', { metaKey: true }, [1, 2]],
  ['Linux x86_64', { ctrlKey: true }, [1, 2]],
  ['Win32', { ctrlKey: true }, [1, 2]],
] as const)('on %s a click with %o leaves %o selected', async (platform, keys, selected) => {
  const element = await make(platform);
  element.applySelection(2, keys);
  expect(element.selectedKeys).toEqual(selected);
});
