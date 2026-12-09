import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Sale {
  id: number;
  day: string;
  units: number;
  total: number;
  currency: string;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Sale>;
  grid.label = 'Sales';
  grid.height = 260;
  grid.locale = 'en-US';
  grid.columns = [
    { id: 'day', field: 'day', header: 'Day', format: { type: 'date' } },
    {
      id: 'units',
      field: 'units',
      header: 'Units',
      format: { type: 'number' },
    },
    {
      id: 'total',
      field: 'total',
      header: 'Total',
      width: 180,
      format: { type: 'currency', currencyField: 'currency' },
    },
  ];
  grid.rowData = ['USD', 'EUR', 'JPY', 'USD'].map((currency, i) => ({
    id: i + 1,
    day: `2027-0${i + 1}-15`,
    units: 1234567.5 / (i + 1),
    total: 98765.4 * (i + 1),
    currency,
  }));

  const language = document.createElement('select');
  language.setAttribute('aria-label', 'Language');
  for (const code of ['en-US', 'es-CO', 'de-DE', 'ar-EG'])
    language.append(new Option(code, code));
  language.addEventListener('change', () => {
    grid.locale = language.value;
    // Arabic reads right to left: the whole grid mirrors.
    grid.dir = language.value.startsWith('ar') ? 'rtl' : 'ltr';
  });
  target.append(language, grid);
}
