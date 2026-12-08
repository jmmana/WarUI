/** Search, status filter, view, sort and the ⌘K shortcut of the Components Library. */
import { SORT_OPTIONS, compare, type SortKey } from './library-sort.js';

export function startLibrary(root: Document): void {
  const query = root.querySelector<HTMLElement & { value: string }>(
    '[data-query]',
  );
  const sort = root.querySelector<
    HTMLElement & { options: unknown; value: string }
  >('[data-sort]');
  const shown = root.querySelector('[data-shown]');
  const sections = [...root.querySelectorAll<HTMLElement>('.lib-section')];
  let filter = 'all';

  const apply = (): void => {
    const text = (query?.value ?? '').trim().toLowerCase();
    let total = 0;
    for (const section of sections) {
      let visible = 0;
      for (const card of section.querySelectorAll<HTMLElement>('.lib-card')) {
        const { name = '', number = '', status = '' } = card.dataset;
        card.hidden = !(
          (filter === 'all' || status === filter) &&
          (name.toLowerCase().includes(text) ||
            number.padStart(3, '0').includes(text))
        );
        if (!card.hidden) visible += 1;
      }
      section.hidden = visible === 0;
      total += visible;
    }
    if (shown)
      shown.textContent = `${total} component${total === 1 ? '' : 's'} shown.`;
  };

  const reorder = (key: SortKey): void => {
    const by = compare(key);
    const data = ({ dataset }: HTMLElement) => ({
      name: dataset.name ?? '',
      number: Number(dataset.number),
      pct: Number(dataset.pct),
      status: dataset.status ?? '',
    });
    for (const list of root.querySelectorAll('.lib-cards'))
      list.append(
        ...[...list.querySelectorAll<HTMLElement>('.lib-card')].sort((a, b) =>
          by(data(a), data(b)),
        ),
      );
  };

  query?.addEventListener('war-input', apply);
  const segmented = (name: string, choose: (value: string) => void): void => {
    const buttons = [
      ...root.querySelectorAll<HTMLButtonElement>(`${name} button`),
    ];
    for (const button of buttons)
      button.addEventListener('click', () => {
        for (const other of buttons)
          other.setAttribute('aria-pressed', String(other === button));
        choose(button.value);
      });
  };
  segmented('[data-filter]', (value) => {
    filter = value;
    apply();
  });
  segmented('[data-view]', (value) =>
    root.querySelector('.lib-main')?.setAttribute('data-layout', value),
  );
  if (sort) {
    Object.assign(sort, { options: SORT_OPTIONS, value: 'number' });
    sort.addEventListener('war-change', (event) =>
      reorder((event as CustomEvent<{ value: SortKey }>).detail.value),
    );
  }
  const find = (): void => {
    query?.scrollIntoView({ block: 'center' });
    query?.shadowRoot?.querySelector('input')?.focus();
  };
  root.querySelector('[data-find]')?.addEventListener('click', find);
  root.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      find();
    }
  });
}
