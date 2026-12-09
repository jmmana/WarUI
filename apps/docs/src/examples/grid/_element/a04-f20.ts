import {
  defineWarGrid,
  type WarGridElement,
  type WarGridServerRequest,
} from '@warlockcode/warui-core';

interface City {
  id: number;
  city: string;
}

const cities: City[] = [
  'Bogota',
  'Boston',
  'Berlin',
  'Lima',
  'Lisbon',
  'Lyon',
].map((city, i) => ({ id: i + 1, city }));

export function mount(target: HTMLElement) {
  defineWarGrid();
  const log = document.createElement('p');
  let first = true;
  let offline = false;

  async function load({ filterModel, signal }: WarGridServerRequest) {
    const text = (filterModel['city'] ?? '').toLowerCase();
    // Short searches answer slowly, so an old answer can arrive last.
    const wait = first ? 100 : text.length < 2 ? 1500 : 200;
    first = false;
    await new Promise((done) => setTimeout(done, wait));
    log.textContent = signal.aborted
      ? `Ignored the late answer for "${text}".`
      : `Showing the answer for "${text}".`;
    if (offline) throw new Error('offline');
    const rows = cities.filter((row) => row.city.toLowerCase().includes(text));
    return { rows, totalCount: rows.length };
  }

  const grid = document.createElement('war-grid') as WarGridElement<City>;
  grid.label = 'Cities';
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [{ id: 'city', field: 'city', header: 'City', width: 220 }];
  grid.filterable = true;
  grid.serverData = { load, pageSize: 10, debounceMs: 100 };

  const fail = document.createElement('button');
  fail.type = 'button';
  fail.textContent = 'Fail the next request';
  fail.addEventListener('click', async () => {
    offline = true;
    await grid.refreshServerData();
    offline = false;
  });
  target.append(fail, grid, log);
}
